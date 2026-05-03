const mongoose = require('mongoose');

const drugSchema = new mongoose.Schema({
  drugId: { type: String, unique: true, required: true },
  name: { type: String, required: true, trim: true },
  genericName: { type: String, trim: true },
  manufacturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  manufacturerName: { type: String },
  composition: { type: String },
  category: { type: String, enum: ['antibiotic', 'analgesic', 'antiviral', 'antifungal', 'vitamin', 'other'], default: 'other' },
  storageConditions: {
    minTemp: { type: Number, default: 15 },
    maxTemp: { type: Number, default: 25 },
    humidity: { type: Number, default: 60 }
  },
  description: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Drug', drugSchema);
