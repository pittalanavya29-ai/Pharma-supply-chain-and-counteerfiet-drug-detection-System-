const crypto = require('crypto');

const generateHash = (data) => {
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
};

const generateBlockchainHash = (batchId, timestamp, data, previousHash) => {
  const blockData = { batchId, timestamp, data, previousHash };
  return generateHash(blockData);
};

const verifyHashChain = (transactions) => {
  if (!transactions || transactions.length === 0) return { valid: true, message: 'No transactions to verify' };
  for (let i = 1; i < transactions.length; i++) {
    const current = transactions[i];
    const previous = transactions[i - 1];
    if (current.previousHash !== previous.blockchainHash) {
      return { valid: false, message: `Hash chain broken at transaction ${i}`, transactionId: current.transactionId };
    }
  }
  return { valid: true, message: 'Blockchain integrity verified' };
};

const generateQRData = (batchId, drugName, manufacturerName, expiryDate) => {
  return JSON.stringify({ batchId, drugName, manufacturerName, expiryDate, timestamp: Date.now() });
};

// Rule-based counterfeit scoring
const calculateAuthenticityScore = (batch, transactions) => {
  let score = 1.0;
  const issues = [];

  // Temperature anomaly check
  if (batch.temperature && (batch.temperature > batch.drug?.storageConditions?.maxTemp + 5 || batch.temperature < batch.drug?.storageConditions?.minTemp - 5)) {
    score -= 0.15;
    issues.push('Temperature out of range');
  }

  // Expiry check
  const now = new Date();
  const expiry = new Date(batch.expiryDate);
  if (expiry < now) {
    score -= 0.3;
    issues.push('Batch is expired');
  } else if ((expiry - now) / (1000 * 60 * 60 * 24) < 30) {
    score -= 0.1;
    issues.push('Expiring within 30 days');
  }

  // Blockchain integrity
  const chainVerification = verifyHashChain(transactions);
  if (!chainVerification.valid) {
    score -= 0.4;
    issues.push('Blockchain hash chain broken - possible tampering');
  }

  // Unusual transaction count (anomaly detection)
  if (transactions && transactions.length > 20) {
    score -= 0.1;
    issues.push('Unusually high number of transactions');
  }

  score = Math.max(0, Math.round(score * 100) / 100);

  let status = 'genuine';
  if (score < 0.75) status = 'counterfeit';
  else if (score < 0.95) status = 'suspicious';

  return { score, status, issues };
};

module.exports = { generateHash, generateBlockchainHash, verifyHashChain, generateQRData, calculateAuthenticityScore };
