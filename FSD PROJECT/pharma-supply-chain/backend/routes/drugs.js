const express = require('express');
const router = express.Router();
const Drug = require('../models/Drug');
const AuditLog = require('../models/AuditLog');
const { protect, authorize } = require('../middleware/auth');

// Get all drugs
router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'manufacturer' ? { manufacturer: req.user._id } : {};
    const drugs = await Drug.find(query).populate('manufacturer', 'name organization').sort({ createdAt: -1 });
    res.json(drugs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single drug
router.get('/:id', protect, async (req, res) => {
  try {
    const drug = await Drug.findById(req.params.id).populate('manufacturer', 'name organization');
    if (!drug) return res.status(404).json({ message: 'Drug not found' });
    res.json(drug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create drug
router.post('/', protect, authorize('manufacturer', 'admin'), async (req, res) => {
  try {
    const { name, genericName, composition, category, storageConditions, description } = req.body;
    const drugId = 'DRG-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
    const drug = await Drug.create({
      drugId, name, genericName, composition, category, storageConditions, description,
      manufacturer: req.user._id, manufacturerName: req.user.name
    });
    await AuditLog.create({ action: 'DRUG_CREATED', performedBy: req.user._id, performedByName: req.user.name, performedByRole: req.user.role, targetEntity: 'Drug', targetId: drug._id.toString(), details: { drugId, name } });
    res.status(201).json(drug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update drug
router.put('/:id', protect, authorize('manufacturer', 'admin'), async (req, res) => {
  try {
    const drug = await Drug.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!drug) return res.status(404).json({ message: 'Drug not found' });
    res.json(drug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete drug
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Drug.findByIdAndDelete(req.params.id);
    res.json({ message: 'Drug removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
