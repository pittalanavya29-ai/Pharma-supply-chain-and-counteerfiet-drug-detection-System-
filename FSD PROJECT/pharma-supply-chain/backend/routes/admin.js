const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const Batch = require('../models/Batch');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect, authorize } = require('../middleware/auth');

// Get all alerts
router.get('/alerts', protect, async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 }).limit(50);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Resolve alert
router.put('/alerts/:id/resolve', protect, authorize('admin', 'pharmacist'), async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { isResolved: true, resolvedAt: new Date(), resolvedBy: req.user._id }, { new: true });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Analytics dashboard data
router.get('/analytics', protect, authorize('admin'), async (req, res) => {
  try {
    const totalDrugs = await require('../models/Drug').countDocuments();
    const totalBatches = await Batch.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalAlerts = await Alert.countDocuments();
    const unresolvedAlerts = await Alert.countDocuments({ isResolved: false });
    const flaggedBatches = await Batch.countDocuments({ isFlagged: true });
    const genuineBatches = await Batch.countDocuments({ isFlagged: false });

    const batchesByStatus = await Batch.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const alertsByType = await Alert.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    const recentTransactions = await Transaction.find().sort({ createdAt: -1 }).limit(10);
    const recentAlerts = await Alert.find().sort({ createdAt: -1 }).limit(10);
    const auditLogs = await AuditLog.find().sort({ createdAt: -1 }).limit(20);

    res.json({
      stats: { totalDrugs, totalBatches, totalUsers, totalAlerts, unresolvedAlerts, flaggedBatches, genuineBatches },
      batchesByStatus, alertsByType, recentTransactions, recentAlerts, auditLogs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users (admin)
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Toggle user active status
router.put('/users/:id/toggle', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get audit logs
router.get('/audit-logs', protect, authorize('admin'), async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
