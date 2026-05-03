const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, unique: true, required: true },
  batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
  batchId: { type: String },
  drugName: { type: String },
  fromHandler: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fromHandlerName: { type: String },
  toHandler: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  toHandlerName: { type: String },
  fromLocation: { type: String },
  toLocation: { type: String },
  transactionType: {
    type: String,
    enum: ['manufactured', 'shipped_to_distributor', 'received_by_distributor', 'shipped_to_pharmacy', 'received_by_pharmacy', 'sold_to_customer', 'flagged', 'recalled'],
    required: true
  },
  quantity: { type: Number },
  temperature: { type: Number },
  humidity: { type: Number },
  notes: { type: String },
  blockchainHash: { type: String },
  previousHash: { type: String },
  verificationStatus: { type: String, enum: ['verified', 'pending', 'failed'], default: 'verified' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
