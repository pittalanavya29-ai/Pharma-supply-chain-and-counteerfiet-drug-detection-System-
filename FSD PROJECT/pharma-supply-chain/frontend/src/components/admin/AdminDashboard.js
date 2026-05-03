import React, { useState, useEffect } from 'react';
import { getAnalytics, getUsers, toggleUser, getAlerts, resolveAlert, getAuditLogs } from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0a5c8a', '#00c896', '#e63946', '#f4a261', '#457b9d'];

export default function AdminDashboard({ activePage }) {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [activePage]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activePage === 'dashboard') { const r = await getAnalytics(); setAnalytics(r.data); }
      if (activePage === 'users') { const r = await getUsers(); setUsers(r.data); }
      if (activePage === 'alerts') { const r = await getAlerts(); setAlerts(r.data); }
      if (activePage === 'audit-logs') { const r = await getAuditLogs(); setLogs(r.data); }
    } catch { }
    setLoading(false);
  };

  const handleToggleUser = async (id) => {
    try { await toggleUser(id); fetchData(); } catch { }
  };

  const handleResolveAlert = async (id) => {
    try { await resolveAlert(id); fetchData(); } catch { }
  };

  if (loading) return <div className="spinner" />;

  if (activePage === 'dashboard' && analytics) return (
    <div>
      <div className="page-header"><h2>Admin Analytics</h2><p>System-wide overview</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { icon: '💊', label: 'Total Drugs', value: analytics.stats.totalDrugs, color: 'var(--primary)' },
          { icon: '📦', label: 'Total Batches', value: analytics.stats.totalBatches, color: 'var(--info)' },
          { icon: '👥', label: 'Users', value: analytics.stats.totalUsers, color: 'var(--secondary)' },
          { icon: '🚨', label: 'Total Alerts', value: analytics.stats.totalAlerts, color: 'var(--danger)' },
          { icon: '⚠️', label: 'Unresolved', value: analytics.stats.unresolvedAlerts, color: 'var(--warning)' },
          { icon: '✅', label: 'Genuine Batches', value: analytics.stats.genuineBatches, color: 'var(--secondary)' },
          { icon: '🚫', label: 'Flagged Batches', value: analytics.stats.flaggedBatches, color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div className="card">
          <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Batches by Status</h5>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics.batchesByStatus.map(d => ({ name: d._id, count: d.count }))}>
              <XAxis dataKey="name" tick={{ fill: '#8fa8be', fontSize: 11 }} />
              <YAxis tick={{ fill: '#8fa8be', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1b2e3e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#e8f4fd' }} />
              <Bar dataKey="count" fill="#0a5c8a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Alerts by Type</h5>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={analytics.alertsByType.map(d => ({ name: d._id, value: d.count }))} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {analytics.alertsByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1b2e3e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>Recent Transactions</h5>
        <table className="table-custom">
          <thead><tr><th>Transaction ID</th><th>Drug</th><th>Type</th><th>From</th><th>To</th><th>Time</th></tr></thead>
          <tbody>
            {analytics.recentTransactions?.map(t => (
              <tr key={t._id}>
                <td><span className="mono">{t.transactionId}</span></td>
                <td>{t.drugName}</td>
                <td>{t.transactionType?.replace(/_/g, ' ')}</td>
                <td>{t.fromHandlerName || '-'}</td>
                <td>{t.toLocation}</td>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (activePage === 'users') return (
    <div>
      <div className="page-header"><h2>User Management</h2><p>{users.length} registered users</p></div>
      <div className="card">
        <table className="table-custom">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Organization</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                <td>{u.organization || '-'}</td>
                <td><span className={u.isActive ? 'badge-genuine' : 'badge-counterfeit'}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                <td><button className="btn-outline-custom" onClick={() => handleToggleUser(u._id)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (activePage === 'alerts') return (
    <div>
      <div className="page-header"><h2>System Alerts</h2></div>
      {alerts.map(a => (
        <div key={a._id} className={`alert-item ${a.isResolved ? 'alert-success' : a.severity === 'critical' ? 'alert-danger' : 'alert-warning'}`} style={{ justifyContent: 'space-between', marginBottom: '8px' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.message}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Type: {a.type} · Severity: {a.severity} · {new Date(a.createdAt).toLocaleString()}
            </div>
          </div>
          {!a.isResolved && <button className="btn-outline-custom" onClick={() => handleResolveAlert(a._id)}>Resolve</button>}
          {a.isResolved && <span className="badge-genuine">✓ Resolved</span>}
        </div>
      ))}
      {alerts.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No alerts found</p>}
    </div>
  );

  if (activePage === 'audit-logs') return (
    <div>
      <div className="page-header"><h2>Audit Logs</h2><p>Immutable record of all system actions</p></div>
      <div className="card">
        <table className="table-custom">
          <thead><tr><th>Action</th><th>Performed By</th><th>Role</th><th>Target</th><th>Status</th><th>Time</th></tr></thead>
          <tbody>
            {logs.map(l => (
              <tr key={l._id}>
                <td><span className="mono" style={{ fontSize: '0.78rem' }}>{l.action}</span></td>
                <td>{l.performedByName || 'System'}</td>
                <td style={{ textTransform: 'capitalize' }}>{l.performedByRole || '-'}</td>
                <td>{l.targetEntity} {l.targetId?.substring(0, 12)}</td>
                <td><span className={l.status === 'success' ? 'badge-genuine' : 'badge-counterfeit'}>{l.status}</span></td>
                <td>{new Date(l.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return <div className="page-header"><h2>{activePage}</h2></div>;
}
