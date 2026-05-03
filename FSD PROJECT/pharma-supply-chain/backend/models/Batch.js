const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  batchId: { type: String, unique: true, required: true },
  drug: { type: mongoose.Schema.Types.ObjectId, ref: 'Drug', required: true },
  drugName: { type: String },
  manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  manufacturerName: { type: String },
  manufacturingDate: { type: Date, required: true },
  expiryDate: { type: Date, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number },
  qrCode: { type: String },
  blockchainHash: { type: String },
  previousHash: { type: String, default: '0000000000000000' },
  status: {
    type: String,
    enum: ['manufactured', 'in_transit', 'at_distributor', 'at_pharmacy', 'sold', 'recalled'],
    default: 'manufactured'
  },
  currentLocation: { type: String, default: 'Manufacturing Plant' },
  currentHandler: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  temperature: { type: Number },
  humidity: { type: Number },
  authenticityScore: { type: Number, default: 1.0 },
  isFlagged: { type: Boolean, default: false },
  flagReason: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Batch', batchSchema);
