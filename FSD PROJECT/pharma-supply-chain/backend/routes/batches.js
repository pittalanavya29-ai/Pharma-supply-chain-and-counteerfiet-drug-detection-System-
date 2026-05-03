const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const Batch = require('../models/Batch');
const Drug = require('../models/Drug');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const AuditLog = require('../models/AuditLog');
const { protect, authorize } = require('../middleware/auth');
const { generateBlockchainHash, generateQRData, calculateAuthenticityScore } = require('../utils/blockchain');

// Get all batches
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'manufacturer') query.manufacturer = req.user._id;
    else if (req.user.role === 'distributor' || req.user.role === 'pharmacist') query.currentHandler = req.user._id;
    const batches = await Batch.find(query).populate('drug', 'name category').populate('manufacturer', 'name organization').sort({ createdAt: -1 });
    res.json(batches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get batch by ID
router.get('/:batchId', protect, async (req, res) => {
  try {
    const batch = await Batch.findOne({ batchId: req.params.batchId }).populate('drug').populate('manufacturer', 'name organization');
    if (!batch) return res.status(404).json({ message: 'Batch not found' });
    res.json(batch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create batch
router.post('/', protect, authorize('manufacturer', 'admin'), async (req, res) => {
  try {
    const { drugId, manufacturingDate, expiryDate, quantity, unitPrice, temperature, humidity } = req.body;
    const drug = await Drug.findById(drugId);
    if (!drug) return res.status(404).json({ message: 'Drug not found' });

    const batchId = 'BATCH-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
    const previousHash = '0000000000000000';
    const blockchainHash = generateBlockchainHash(batchId, new Date(), { drugId, quantity, manufacturingDate }, previousHash);
    const qrData = generateQRData(batchId, drug.name, req.user.name, expiryDate);
    const qrCode = await QRCode.toDataURL(qrData);

    const batch = await Batch.create({
      batchId, drug: drugId, drugName: drug.name, manufacturer: req.user._id,
      manufacturerName: req.user.name, manufacturingDate, expiryDate, quantity, unitPrice,
      qrCode, blockchainHash, previousHash, temperature, humidity, currentHandler: req.user._id
    });

    await Transaction.create({
      transactionId: 'TXN-' + Date.now(),
      batch: batch._id, batchId, drugName: drug.name,
      fromHandlerName: req.user.name, toHandler: req.user._id, toHandlerName: req.user.name,
      fromLocation: 'Origin', toLocation: 'Manufacturing Plant',
      transactionType: 'manufactured', quantity,
      blockchainHash, previousHash
    });

    await AuditLog.create({ action: 'BATCH_CREATED', performedBy: req.user._id, performedByName: req.user.name, performedByRole: req.user.role, targetEntity: 'Batch', targetId: batchId, details: { batchId, drugName: drug.name, quantity } });

    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('batch_created', { batchId, drugName: drug.name, manufacturer: req.user.name });
    }

    res.status(201).json(batch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify/authenticate batch
router.post('/verify/:batchId', protect, async (req, res) => {
  try {
    const batch = await Batch.findOne({ batchId: req.params.batchId }).populate('drug');
    if (!batch) return res.status(404).json({ message: 'Batch not found - possible counterfeit!' });

    const transactions = await Transaction.find({ batchId: req.params.batchId }).sort({ createdAt: 1 });
    const { score, status, issues } = calculateAuthenticityScore(batch, transactions);

    // Update batch authenticity score
    batch.authenticityScore = score;
    if (status === 'counterfeit' || status === 'suspicious') {
      batch.isFlagged = true;
      batch.flagReason = issues.join(', ');
      await batch.save();

      // Create alert
      const alertId = 'ALT-' + Date.now();
      const alert = await Alert.create({
        alertId, type: status === 'counterfeit' ? 'counterfeit_detected' : 'suspicious_activity',
        severity: status === 'counterfeit' ? 'critical' : 'high',
        batch: batch._id, batchId: batch.batchId, drugName: batch.drugName,
        message: `${status === 'counterfeit' ? 'COUNTERFEIT' : 'SUSPICIOUS'} batch detected: ${batch.batchId}`,
        details: { score, issues }, reportedBy: req.user._id, reportedByName: req.user.name
      });

      if (req.app.get('io')) {
        req.app.get('io').emit('counterfeit_alert', { alert, batch: batch.batchId, drugName: batch.drugName, score, status });
      }
    } else {
      await batch.save();
    }

    await AuditLog.create({ action: 'BATCH_VERIFIED', performedBy: req.user._id, performedByName: req.user.name, performedByRole: req.user.role, targetEntity: 'Batch', targetId: batch.batchId, details: { score, status, issues } });

    res.json({ batch, score, status, issues, transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update batch status (transfer)
router.put('/transfer/:batchId', protect, async (req, res) => {
  try {
    const { toHandlerId, toLocation, transactionType, temperature, humidity, notes } = req.body;
    const batch = await Batch.findOne({ batchId: req.params.batchId });
    if (!batch) return res.status(404).json({ message: 'Batch not found' });

    const lastTxn = await Transaction.findOne({ batchId: req.params.batchId }).sort({ createdAt: -1 });
    const previousHash = lastTxn ? lastTxn.blockchainHash : '0000000000000000';
    const newHash = generateBlockchainHash(batch.batchId, new Date(), { toHandlerId, toLocation, transactionType }, previousHash);

    const txn = await Transaction.create({
      transactionId: 'TXN-' + Date.now(),
      batch: batch._id, batchId: batch.batchId, drugName: batch.drugName,
      fromHandler: req.user._id, fromHandlerName: req.user.name,
      toHandler: toHandlerId, fromLocation: batch.currentLocation, toLocation,
      transactionType, quantity: batch.quantity, temperature, humidity, notes,
      blockchainHash: newHash, previousHash
    });

    batch.currentHandler = toHandlerId;
    batch.currentLocation = toLocation;
    batch.status = transactionType.includes('distributor') ? 'at_distributor' : transactionType.includes('pharmacy') ? 'at_pharmacy' : transactionType.includes('sold') ? 'sold' : 'in_transit';
    batch.temperature = temperature;
    batch.humidity = humidity;
    await batch.save();

    if (req.app.get('io')) {
      req.app.get('io').emit('batch_transferred', { batchId: batch.batchId, drugName: batch.drugName, from: req.user.name, toLocation, transactionType });
    }

    res.json({ batch, transaction: txn });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get supply chain for a batch
router.get('/supply-chain/:batchId', protect, async (req, res) => {
  try {
    const batch = await Batch.findOne({ batchId: req.params.batchId }).populate('drug').populate('manufacturer', 'name organization');
    if (!batch) return res.status(404).json({ message: 'Batch not found' });
    const transactions = await Transaction.find({ batchId: req.params.batchId }).sort({ createdAt: 1 });
    res.json({ batch, transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
