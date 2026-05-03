const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  alertId: { type: String, unique: true, required: true },
  type: {
    type: String,
    enum: ['counterfeit_detected', 'temperature_anomaly', 'expiry_warning', 'tampering_detected', 'suspicious_activity'],
    required: true
  },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
  batchId: { type: String },
  drugName: { type: String },
  message: { type: String, required: true },
  details: { type: Object },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reportedByName: { type: String },
  isResolved: { type: Boolean, default: false },
  resolvedAt: { type: Date },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
