import React, { useState } from 'react';
import { verifyBatch, getSupplyChain } from '../../utils/api';

export default function VerifyBatch() {
  const [batchId, setBatchId] = useState('');
  const [result, setResult] = useState(null);
  const [chain, setChain] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(''); setResult(null); setChain(null);
    setLoading(true);
    try {
      const [vRes, cRes] = await Promise.all([
        verifyBatch(batchId.trim()),
        getSupplyChain(batchId.trim())
      ]);
      setResult(vRes.data);
      setChain(cRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Batch not found or verification failed');
    }
    setLoading(false);
  };

  const getScoreColor = (score) => {
    if (score >= 0.95) return 'var(--secondary)';
    if (score >= 0.75) return 'var(--warning)';
    return 'var(--danger)';
  };

  const statusIcon = (status) => {
    if (status === 'genuine') return '✅';
    if (status === 'suspicious') return '⚠️';
    return '🚨';
  };

  return (
    <div>
      <div className="page-header">
        <h2>🔍 Drug Verification</h2>
        <p>Enter a batch ID to verify authenticity using blockchain hash chain validation</p>
      </div>

      <div className="card" style={{ maxWidth: 500, marginBottom: '24px' }}>
        <form onSubmit={handleVerify}>
          <div className="form-group">
            <label className="form-label">Batch ID</label>
            <input className="form-input" value={batchId} onChange={e => setBatchId(e.target.value)}
              placeholder="e.g., BATCH-1234567890-ABCD" required />
          </div>
          <button className="btn-primary-custom" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Verifying...' : '🔐 Verify Authenticity'}
          </button>
        </form>
      </div>

      {error && <div className="alert-item alert-danger"><span>🚨</span><span>{error}</span></div>}

      {result && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Authenticity Result */}
          <div className="card">
            <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Authenticity Result</h5>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: '8px' }}>{statusIcon(result.status)}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: getScoreColor(result.score), marginBottom: '4px', textTransform: 'uppercase' }}>
                {result.status}
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: getScoreColor(result.score) }}>
                {(result.score * 100).toFixed(0)}%
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Authenticity Score</div>
            </div>

            <div className="score-bar" style={{ marginBottom: '12px' }}>
              <div className="score-fill" style={{ width: `${result.score * 100}%`, background: getScoreColor(result.score) }} />
            </div>

            {result.issues?.length > 0 && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>ISSUES DETECTED</div>
                {result.issues.map((issue, i) => (
                  <div key={i} className="alert-item alert-warning" style={{ marginBottom: '6px' }}>
                    <span>⚠️</span><span style={{ fontSize: '0.8rem' }}>{issue}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Batch Info */}
          <div className="card">
            <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Batch Information</h5>
            {[
              { label: 'Drug Name', value: result.batch?.drugName },
              { label: 'Batch ID', value: result.batch?.batchId, mono: true },
              { label: 'Manufacturer', value: result.batch?.manufacturerName },
              { label: 'Mfg Date', value: new Date(result.batch?.manufacturingDate).toLocaleDateString() },
              { label: 'Expiry Date', value: new Date(result.batch?.expiryDate).toLocaleDateString() },
              { label: 'Current Location', value: result.batch?.currentLocation },
              { label: 'Quantity', value: result.batch?.quantity },
              { label: 'Blockchain Hash', value: result.batch?.blockchainHash?.substring(0, 20) + '...', mono: true },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                <span className={item.mono ? 'mono' : ''} style={{ fontWeight: 500 }}>{item.value || '-'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Supply Chain Timeline */}
      {chain && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h5 style={{ marginBottom: '20px', fontWeight: 600 }}>🗺️ Supply Chain Journey ({chain.transactions?.length} steps)</h5>
          <div className="timeline">
            {chain.transactions?.map((txn, i) => (
              <div key={txn._id} className="timeline-item">
                <div className={`timeline-dot ${txn.verificationStatus === 'verified' ? 'success' : 'danger'}`} />
                <div className="timeline-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{txn.transactionType?.replace(/_/g, ' ').toUpperCase()}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(txn.createdAt).toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {txn.fromLocation && <span>From: {txn.fromLocation} → </span>}
                    <span>To: {txn.toLocation}</span>
                  </div>
                  {txn.fromHandlerName && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>Handler: {txn.fromHandlerName}</div>}
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }} className="mono">
                    Hash: {txn.blockchainHash?.substring(0, 32)}...
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
