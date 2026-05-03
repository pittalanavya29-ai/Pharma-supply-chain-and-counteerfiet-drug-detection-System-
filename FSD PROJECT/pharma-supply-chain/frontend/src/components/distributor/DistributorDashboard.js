import React, { useState, useEffect } from 'react';
import { getBatches, getUsers, transferBatch } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import VerifyBatch from '../common/VerifyBatch';

export default function DistributorDashboard({ activePage }) {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [transferForm, setTransferForm] = useState({ batchId: '', toHandlerId: '', toLocation: '', transactionType: 'shipped_to_pharmacy', temperature: '', humidity: '', notes: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [b, u] = await Promise.all([getBatches(), getUsers().catch(() => ({ data: [] }))]);
      setBatches(b.data);
      setUsers(u.data.filter(u => u.role === 'pharmacist'));
    } catch { }
    setLoading(false);
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await transferBatch(transferForm.batchId, {
        toHandlerId: transferForm.toHandlerId,
        toLocation: transferForm.toLocation,
        transactionType: transferForm.transactionType,
        temperature: transferForm.temperature,
        humidity: transferForm.humidity,
        notes: transferForm.notes
      });
      setMsg('✅ Transfer recorded and blockchain updated!');
      fetchData();
    } catch (err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  if (loading) return <div className="spinner" />;

  if (activePage === 'dashboard') return (
    <div>
      <div className="page-header"><h2>Distributor Dashboard</h2><p>Welcome, {user?.name} · {user?.organization}</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { icon: '📦', label: 'Assigned Batches', value: batches.length, color: 'var(--primary)' },
          { icon: '🚚', label: 'In Transit', value: batches.filter(b => b.status === 'in_transit').length, color: 'var(--info)' },
          { icon: '🏪', label: 'At Pharmacy', value: batches.filter(b => b.status === 'at_pharmacy').length, color: 'var(--secondary)' },
          { icon: '🚨', label: 'Flagged', value: batches.filter(b => b.isFlagged).length, color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Recent Batches</h5>
        <table className="table-custom">
          <thead><tr><th>Batch ID</th><th>Drug</th><th>Location</th><th>Status</th><th>Temp</th></tr></thead>
          <tbody>
            {batches.slice(0, 8).map(b => (
              <tr key={b._id}>
                <td><span className="mono">{b.batchId}</span></td>
                <td>{b.drugName}</td>
                <td>{b.currentLocation}</td>
                <td><span className={b.isFlagged ? 'badge-counterfeit' : 'badge-genuine'}>{b.isFlagged ? '⚠️ Flagged' : b.status}</span></td>
                <td>{b.temperature ? `${b.temperature}°C` : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (activePage === 'verify') return <VerifyBatch />;

  if (activePage === 'transfer') return (
    <div>
      <div className="page-header"><h2>Transfer Batch</h2><p>Record a supply chain transfer — updates blockchain hash chain</p></div>
      {msg && <div className={`alert-item ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`} style={{ marginBottom: '16px' }}><span>{msg}</span></div>}
      <div className="card" style={{ maxWidth: 560 }}>
        <form onSubmit={handleTransfer}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Batch ID *</label>
              <select className="form-input" required value={transferForm.batchId} onChange={e => setTransferForm({ ...transferForm, batchId: e.target.value })}>
                <option value="">Select batch...</option>
                {batches.map(b => <option key={b._id} value={b.batchId}>{b.batchId} – {b.drugName}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Transfer Type</label>
              <select className="form-input" value={transferForm.transactionType} onChange={e => setTransferForm({ ...transferForm, transactionType: e.target.value })}>
                <option value="shipped_to_distributor">Ship to Distributor</option>
                <option value="received_by_distributor">Received by Distributor</option>
                <option value="shipped_to_pharmacy">Ship to Pharmacy</option>
                <option value="received_by_pharmacy">Received by Pharmacy</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Destination Location *</label>
              <input className="form-input" required value={transferForm.toLocation} onChange={e => setTransferForm({ ...transferForm, toLocation: e.target.value })} placeholder="e.g., Hyderabad Warehouse" />
            </div>
            <div className="form-group"><label className="form-label">Temperature (°C)</label><input className="form-input" type="number" value={transferForm.temperature} onChange={e => setTransferForm({ ...transferForm, temperature: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Humidity (%)</label><input className="form-input" type="number" value={transferForm.humidity} onChange={e => setTransferForm({ ...transferForm, humidity: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Notes</label><textarea className="form-input" rows={2} value={transferForm.notes} onChange={e => setTransferForm({ ...transferForm, notes: e.target.value })} /></div>
          </div>
          <button className="btn-primary-custom" type="submit">🔐 Record Transfer</button>
        </form>
      </div>
    </div>
  );

  if (activePage === 'batches') return (
    <div>
      <div className="page-header"><h2>My Batches</h2></div>
      <div className="card">
        <table className="table-custom">
          <thead><tr><th>Batch ID</th><th>Drug</th><th>Qty</th><th>Location</th><th>Status</th><th>Temp</th><th>Expiry</th></tr></thead>
          <tbody>
            {batches.map(b => (
              <tr key={b._id}>
                <td><span className="mono">{b.batchId}</span></td>
                <td>{b.drugName}</td>
                <td>{b.quantity}</td>
                <td>{b.currentLocation}</td>
                <td><span className={b.isFlagged ? 'badge-counterfeit' : 'badge-genuine'}>{b.status}</span></td>
                <td>{b.temperature ? `${b.temperature}°C` : '-'}</td>
                <td>{new Date(b.expiryDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (activePage === 'supply-chain') return <VerifyBatch />;

  return <div className="page-header"><h2>{activePage}</h2></div>;
}
