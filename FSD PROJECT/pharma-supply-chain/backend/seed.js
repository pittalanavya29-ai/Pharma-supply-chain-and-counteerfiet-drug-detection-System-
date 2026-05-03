const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Drug = require('./models/Drug');
const Batch = require('./models/Batch');
const Transaction = require('./models/Transaction');
const { generateBlockchainHash, generateQRData } = require('./utils/blockchain');
const QRCode = require('qrcode');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await Promise.all([User.deleteMany(), Drug.deleteMany(), Batch.deleteMany(), Transaction.deleteMany()]);
  console.log('Cleared existing data');

  // Create users
  const users = await User.insertMany([
    { name: 'Admin User', email: 'admin@pharma.com', password: await bcrypt.hash('admin123', 10), role: 'admin', organization: 'PharmaSys Admin', isActive: true },
    { name: 'Sun Pharma', email: 'mfr@pharma.com', password: await bcrypt.hash('mfr123', 10), role: 'manufacturer', organization: 'Sun Pharmaceuticals Ltd', licenseNumber: 'MFR-001', isActive: true },
    { name: 'Apollo Logistics', email: 'dist@pharma.com', password: await bcrypt.hash('dist123', 10), role: 'distributor', organization: 'Apollo Distribution Co', licenseNumber: 'DIST-001', isActive: true },
    { name: 'MedPlus Pharmacy', email: 'pharm@pharma.com', password: await bcrypt.hash('pharm123', 10), role: 'pharmacist', organization: 'MedPlus Hyderabad', licenseNumber: 'PHARM-001', isActive: true },
    { name: 'Ravi Kumar', email: 'cust@pharma.com', password: await bcrypt.hash('cust123', 10), role: 'customer', isActive: true },
  ]);

  const mfr = users.find(u => u.role === 'manufacturer');
  const dist = users.find(u => u.role === 'distributor');
  const pharm = users.find(u => u.role === 'pharmacist');

  // Create drugs
  const drugs = await Drug.insertMany([
    { drugId: 'DRG-001', name: 'Amoxicillin', genericName: 'Amoxicillin Trihydrate', manufacturer: mfr._id, manufacturerName: mfr.name, composition: 'Amoxicillin 500mg', category: 'antibiotic', storageConditions: { minTemp: 15, maxTemp: 25, humidity: 60 }, description: 'Broad-spectrum antibiotic' },
    { drugId: 'DRG-002', name: 'Paracetamol', genericName: 'Acetaminophen', manufacturer: mfr._id, manufacturerName: mfr.name, composition: 'Paracetamol 500mg', category: 'analgesic', storageConditions: { minTemp: 10, maxTemp: 30, humidity: 65 }, description: 'Pain reliever and fever reducer' },
    { drugId: 'DRG-003', name: 'Azithromycin', genericName: 'Azithromycin Dihydrate', manufacturer: mfr._id, manufacturerName: mfr.name, composition: 'Azithromycin 250mg', category: 'antibiotic', storageConditions: { minTemp: 15, maxTemp: 25, humidity: 55 }, description: 'Macrolide antibiotic' },
  ]);

  // Create batches with full supply chain
  for (let i = 0; i < drugs.length; i++) {
    const drug = drugs[i];
    const batchId = `BATCH-${Date.now() + i}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    const prevHash = '0000000000000000';
    const hash1 = generateBlockchainHash(batchId, new Date(), { stage: 'manufactured', drugId: drug._id }, prevHash);
    const qrData = generateQRData(batchId, drug.name, mfr.name, new Date(Date.now() + 365 * 24 * 60 * 60 * 1000));
    const qrCode = await QRCode.toDataURL(qrData);

    const batch = await Batch.create({
      batchId, drug: drug._id, drugName: drug.name, manufacturer: mfr._id, manufacturerName: mfr.name,
      manufacturingDate: new Date(), expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      quantity: 1000 + i * 500, unitPrice: 10 + i * 5, qrCode, blockchainHash: hash1, previousHash: prevHash,
      status: 'at_pharmacy', currentLocation: 'MedPlus Hyderabad', currentHandler: pharm._id, temperature: 22, humidity: 58
    });

    // Transactions (supply chain journey)
    const txns = [
      { type: 'manufactured', from: null, fromName: mfr.name, to: mfr._id, toName: mfr.name, loc: 'Manufacturing Plant', prevH: prevHash, hash: hash1 },
    ];

    const hash2 = generateBlockchainHash(batchId, new Date(), { stage: 'shipped_to_distributor' }, hash1);
    const hash3 = generateBlockchainHash(batchId, new Date(), { stage: 'received_by_distributor' }, hash2);
    const hash4 = generateBlockchainHash(batchId, new Date(), { stage: 'shipped_to_pharmacy' }, hash3);
    const hash5 = generateBlockchainHash(batchId, new Date(), { stage: 'received_by_pharmacy' }, hash4);

    const allTxns = [
      { transactionId: `TXN-${Date.now()}-1-${i}`, batch: batch._id, batchId, drugName: drug.name, fromHandlerName: mfr.name, toHandler: mfr._id, toHandlerName: mfr.name, fromLocation: 'Origin', toLocation: 'Manufacturing Plant', transactionType: 'manufactured', quantity: batch.quantity, temperature: 22, blockchainHash: hash1, previousHash: prevHash },
      { transactionId: `TXN-${Date.now()}-2-${i}`, batch: batch._id, batchId, drugName: drug.name, fromHandler: mfr._id, fromHandlerName: mfr.name, toHandler: dist._id, toHandlerName: dist.name, fromLocation: 'Manufacturing Plant', toLocation: 'Apollo Warehouse', transactionType: 'shipped_to_distributor', quantity: batch.quantity, temperature: 23, blockchainHash: hash2, previousHash: hash1 },
      { transactionId: `TXN-${Date.now()}-3-${i}`, batch: batch._id, batchId, drugName: drug.name, fromHandler: dist._id, fromHandlerName: dist.name, toHandler: dist._id, toHandlerName: dist.name, fromLocation: 'Apollo Warehouse', toLocation: 'Apollo Warehouse (Received)', transactionType: 'received_by_distributor', quantity: batch.quantity, temperature: 21, blockchainHash: hash3, previousHash: hash2 },
      { transactionId: `TXN-${Date.now()}-4-${i}`, batch: batch._id, batchId, drugName: drug.name, fromHandler: dist._id, fromHandlerName: dist.name, toHandler: pharm._id, toHandlerName: pharm.name, fromLocation: 'Apollo Warehouse', toLocation: 'MedPlus Hyderabad', transactionType: 'shipped_to_pharmacy', quantity: batch.quantity, temperature: 22, blockchainHash: hash4, previousHash: hash3 },
      { transactionId: `TXN-${Date.now()}-5-${i}`, batch: batch._id, batchId, drugName: drug.name, fromHandler: pharm._id, fromHandlerName: pharm.name, toHandler: pharm._id, toHandlerName: pharm.name, fromLocation: 'MedPlus Hyderabad', toLocation: 'MedPlus Hyderabad (Received)', transactionType: 'received_by_pharmacy', quantity: batch.quantity, temperature: 22, blockchainHash: hash5, previousHash: hash4 },
    ];

    await Transaction.insertMany(allTxns);
    console.log(`✅ Created batch: ${batchId} for ${drug.name}`);
  }

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Demo Login Credentials:');
  console.log('Admin:        admin@pharma.com    / admin123');
  console.log('Manufacturer: mfr@pharma.com      / mfr123');
  console.log('Distributor:  dist@pharma.com     / dist123');
  console.log('Pharmacist:   pharm@pharma.com    / pharm123');
  console.log('Customer:     cust@pharma.com     / cust123');

  mongoose.disconnect();
};

seed().catch(err => { console.error(err); mongoose.disconnect(); });
