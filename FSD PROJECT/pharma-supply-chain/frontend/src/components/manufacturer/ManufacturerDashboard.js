import React, { useState, useEffect } from 'react';
import { getDrugs, getBatches, createDrug, createBatch } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function ManufacturerDashboard({ activePage }) {
  const { user } = useAuth();
  const [drugs, setDrugs] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [drugForm, setDrugForm] = useState({ name: '', genericName: '', composition: '', category: 'other', description: '', storageConditions: { minTemp: 15, maxTemp: 25, humidity: 60 } });
  const [batchForm, setBatchForm] = useState({ drugId: '', manufacturingDate: '', expiryDate: '', quantity: '', unitPrice: '', temperature: '', humidity: '' });
  const [selectedBatch, setSelectedBatch] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [d, b] = await Promise.all([getDrugs(), getBatches()]);
      setDrugs(d.data); setBatches(b.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleCreateDrug = async (e) => {
    e.preventDefault();
    try {
      await createDrug(drugForm);
      setMsg('✅ Drug registered successfully!');
      setDrugForm({ name: '', genericName: '', composition: '', category: 'other', description: '', storageConditions: { minTemp: 15, maxTemp: 25, humidity: 60 } });
      fetchData();
    } catch (err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      const res = await createBatch(batchForm);
      setMsg('✅ Batch created! ID: ' + res.data.batchId);
      setSelectedBatch(res.data);
      fetchData();
    } catch (err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  if (loading) return <div className="spinner" />;

  if (activePage === 'dashboard') return (
    <div>
      <div className="page-header">
        <h2>Manufacturer Dashboard</h2>
        <p>Welcome back, {user?.name} · {user?.organization}</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { icon: '💊', label: 'Registered Drugs', value: drugs.length, color: 'var(--primary)' },
          { icon: '📦', label: 'Total Batches', value: batches.length, color: 'var(--secondary)' },
          { icon: '🚨', label: 'Flagged Batches', value: batches.filter(b => b.isFlagged).length, color: 'var(--danger)' },
          { icon: '✅', label: 'Genuine Batches', value: batches.filter(b => !b.isFlagged).length, color: 'var(--secondary)' },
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
          <thead><tr><th>Batch ID</th><th>Drug</th><th>Quantity</th><th>Status</th><th>Expiry</th></tr></thead>
          <tbody>
            {batches.slice(0, 8).map(b => (
              <tr key={b._id}>
                <td><span className="mono">{b.batchId}</span></td>
                <td>{b.drugName}</td>
                <td>{b.quantity}</td>
                <td><span className={b.isFlagged ? 'badge-counterfeit' : 'badge-genuine'}>{b.isFlagged ? 'Flagged' : b.status}</span></td>
                <td>{new Date(b.expiryDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (activePage === 'drugs') return (
    <div>
      <div className="page-header"><h2>My Drugs</h2><p>Registered pharmaceutical products</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {drugs.map(d => (
          <div key={d._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>{d.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.genericName}</div>
              </div>
              <span className="badge-genuine">{d.category}</span>
            </div>
            <div style={{ marginTop: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <div>🌡️ {d.storageConditions?.minTemp}–{d.storageConditions?.maxTemp}°C</div>
              <div className="mono" style={{ marginTop: '4px' }}>{d.drugId}</div>
            </div>
          </div>
        ))}
        {drugs.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No drugs registered yet.</p>}
      </div>
    </div>
  );

  if (activePage === 'register-drug') return (
    <div>
      <div className="page-header"><h2>Register New Drug</h2><p>Add a new pharmaceutical product to the system</p></div>
      {msg && <div className={`alert-item ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`} style={{ marginBottom: '16px' }}><span>{msg}</span></div>}
      <div className="card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleCreateDrug}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group"><label className="form-label">Drug Name *</label><input className="form-input" required value={drugForm.name} onChange={e => setDrugForm({ ...drugForm, name: e.target.value })} placeholder="e.g., Amoxicillin" /></div>
            <div className="form-group"><label className="form-label">Generic Name</label><input className="form-input" value={drugForm.genericName} onChange={e => setDrugForm({ ...drugForm, genericName: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Composition</label><input className="form-input" value={drugForm.composition} onChange={e => setDrugForm({ ...drugForm, composition: e.target.value })} placeholder="Active ingredients" /></div>
            <div className="form-group"><label className="form-label">Category</label>
              <select className="form-input" value={drugForm.category} onChange={e => setDrugForm({ ...drugForm, category: e.target.value })}>
                {['antibiotic','analgesic','antiviral','antifungal','vitamin','other'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Max Temp (°C)</label><input className="form-input" type="number" value={drugForm.storageConditions.maxTemp} onChange={e => setDrugForm({ ...drugForm, storageConditions: { ...drugForm.storageConditions, maxTemp: e.target.value } })} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Description</label><textarea className="form-input" rows={3} value={drugForm.description} onChange={e => setDrugForm({ ...drugForm, description: e.target.value })} /></div>
          </div>
          <button className="btn-primary-custom" type="submit">Register Drug</button>
        </form>
      </div>
    </div>
  );

  if (activePage === 'new-batch') return (
    <div>
      <div className="page-header"><h2>Create New Batch</h2><p>Register a production batch with QR code & blockchain hash</p></div>
      {msg && <div className={`alert-item ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`} style={{ marginBottom: '16px' }}><span>{msg}</span></div>}
      <div style={{ display: 'grid', gridTemplateColumns: selectedBatch ? '1fr 1fr' : '1fr', gap: '24px' }}>
        <div className="card">
          <form onSubmit={handleCreateBatch}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Drug *</label>
                <select className="form-input" required value={batchForm.drugId} onChange={e => setBatchForm({ ...batchForm, drugId: e.target.value })}>
                  <option value="">Select a drug...</option>
                  {drugs.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Mfg Date *</label><input className="form-input" type="date" required value={batchForm.manufacturingDate} onChange={e => setBatchForm({ ...batchForm, manufacturingDate: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Expiry Date *</label><input className="form-input" type="date" required value={batchForm.expiryDate} onChange={e => setBatchForm({ ...batchForm, expiryDate: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Quantity *</label><input className="form-input" type="number" required value={batchForm.quantity} onChange={e => setBatchForm({ ...batchForm, quantity: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Unit Price (₹)</label><input className="form-input" type="number" value={batchForm.unitPrice} onChange={e => setBatchForm({ ...batchForm, unitPrice: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Temperature (°C)</label><input className="form-input" type="number" value={batchForm.temperature} onChange={e => setBatchForm({ ...batchForm, temperature: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Humidity (%)</label><input className="form-input" type="number" value={batchForm.humidity} onChange={e => setBatchForm({ ...batchForm, humidity: e.target.value })} /></div>
            </div>
            <button className="btn-primary-custom" type="submit">🔐 Generate Batch + QR Code</button>
          </form>
        </div>
        {selectedBatch && (
          <div className="card">
            <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>✅ Batch Created</h5>
            <div className="qr-container">
              <img src={selectedBatch.qrCode} alt="QR Code" style={{ width: 180 }} />
              <p style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Scan to verify authenticity</p>
            </div>
            <div style={{ marginTop: '12px', fontSize: '0.8rem' }}>
              <div style={{ marginBottom: '6px' }}><span style={{ color: 'var(--text-muted)' }}>Batch ID: </span><span className="mono">{selectedBatch.batchId}</span></div>
              <div style={{ wordBreak: 'break-all' }}><span style={{ color: 'var(--text-muted)' }}>Hash: </span><span className="mono" style={{ fontSize: '0.7rem' }}>{selectedBatch.blockchainHash?.substring(0, 40)}...</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (activePage === 'batches') return (
    <div>
      <div className="page-header"><h2>All Batches</h2></div>
      <div className="card">
        <table className="table-custom">
          <thead><tr><th>Batch ID</th><th>Drug</th><th>Qty</th><th>Status</th><th>Location</th><th>Expiry</th><th>Flagged</th></tr></thead>
          <tbody>
            {batches.map(b => (
              <tr key={b._id}>
                <td><span className="mono">{b.batchId}</span></td>
                <td>{b.drugName}</td>
                <td>{b.quantity}</td>
                <td>{b.status}</td>
                <td>{b.currentLocation}</td>
                <td>{new Date(b.expiryDate).toLocaleDateString()}</td>
                <td><span className={b.isFlagged ? 'badge-counterfeit' : 'badge-genuine'}>{b.isFlagged ? '⚠️ Yes' : '✓ No'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return <div className="page-header"><h2>{activePage}</h2></div>;
}
