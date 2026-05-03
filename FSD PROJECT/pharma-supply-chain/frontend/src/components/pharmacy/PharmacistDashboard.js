import React, { useState, useEffect } from 'react';
import { getBatches, getAlerts, resolveAlert } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import VerifyBatch from '../common/VerifyBatch';

export default function PharmacistDashboard({ activePage }) {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [b, a] = await Promise.all([getBatches(), getAlerts()]);
      setBatches(b.data); setAlerts(a.data);
    } catch { }
    setLoading(false);
  };

  const handleResolve = async (id) => {
    try { await resolveAlert(id); fetchData(); } catch { }
  };

  if (loading) return <div className="spinner" />;

  if (activePage === 'dashboard') return (
    <div>
      <div className="page-header"><h2>Pharmacist Dashboard</h2><p>Welcome, {user?.name}</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { icon: '📦', label: 'Inventory', value: batches.length, color: 'var(--primary)' },
          { icon: '🚨', label: 'Active Alerts', value: alerts.filter(a => !a.isResolved).length, color: 'var(--danger)' },
          { icon: '⚠️', label: 'Flagged Batches', value: batches.filter(b => b.isFlagged).length, color: 'var(--warning)' },
          { icon: '✅', label: 'Genuine', value: batches.filter(b => !b.isFlagged).length, color: 'var(--secondary)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Recent Alerts</h5>
        {alerts.filter(a => !a.isResolved).slice(0, 5).map(a => (
          <div key={a._id} className={`alert-item ${a.severity === 'critical' ? 'alert-danger' : a.severity === 'high' ? 'alert-warning' : 'alert-info'}`} style={{ justifyContent: 'space-between' }}>
            <div><div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{a.message}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(a.createdAt).toLocaleString()}</div></div>
            <button className="btn-outline-custom" onClick={() => handleResolve(a._id)}>Resolve</button>
          </div>
        ))}
        {alerts.filter(a => !a.isResolved).length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No active alerts</p>}
      </div>
    </div>
  );

  if (activePage === 'verify' || activePage === 'supply-chain') return <VerifyBatch />;

  if (activePage === 'alerts') return (
    <div>
      <div className="page-header"><h2>Alerts</h2><p>Counterfeit and anomaly alerts</p></div>
      {alerts.map(a => (
        <div key={a._id} className={`alert-item ${a.isResolved ? 'alert-success' : a.severity === 'critical' ? 'alert-danger' : 'alert-warning'}`} style={{ justifyContent: 'space-between', marginBottom: '8px' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.message}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Batch: {a.batchId} · {new Date(a.createdAt).toLocaleString()}</div>
          </div>
          {!a.isResolved && <button className="btn-outline-custom" onClick={() => handleResolve(a._id)}>Resolve</button>}
          {a.isResolved && <span className="badge-genuine">Resolved</span>}
        </div>
      ))}
    </div>
  );

  if (activePage === 'batches') return (
    <div>
      <div className="page-header"><h2>Inventory</h2></div>
      <div className="card">
        <table className="table-custom">
          <thead><tr><th>Batch ID</th><th>Drug</th><th>Qty</th><th>Status</th><th>Score</th><th>Expiry</th></tr></thead>
          <tbody>
            {batches.map(b => (
              <tr key={b._id}>
                <td><span className="mono">{b.batchId}</span></td>
                <td>{b.drugName}</td>
                <td>{b.quantity}</td>
                <td><span className={b.isFlagged ? 'badge-counterfeit' : 'badge-genuine'}>{b.isFlagged ? '⚠️ Flagged' : b.status}</span></td>
                <td>{b.authenticityScore ? `${(b.authenticityScore * 100).toFixed(0)}%` : '100%'}</td>
                <td>{new Date(b.expiryDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return <div className="page-header"><h2>{activePage}</h2></div>;
}
