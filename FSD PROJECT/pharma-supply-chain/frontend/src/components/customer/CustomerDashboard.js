import React from 'react';
import VerifyBatch from '../common/VerifyBatch';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard({ activePage }) {
  const { user } = useAuth();

  if (activePage === 'verify' || activePage === 'supply-chain') return <VerifyBatch />;

  return (
    <div>
      <div className="page-header"><h2>Customer Portal</h2><p>Welcome, {user?.name}</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🔍</div>
          <h4 style={{ marginBottom: '8px' }}>Verify Drug Authenticity</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '16px' }}>Enter a batch ID to check if your medicine is genuine using our blockchain verification system.</p>
          <div className="badge-genuine" style={{ display: 'inline-block' }}>Click "Verify Drug" in the sidebar</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🗺️</div>
          <h4 style={{ marginBottom: '8px' }}>Track Supply Chain</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '16px' }}>See the complete journey of your medicine from manufacturer to pharmacy with full transparency.</p>
          <div className="badge-genuine" style={{ display: 'inline-block' }}>Click "Track Journey" in the sidebar</div>
        </div>
        <div className="card" style={{ padding: '20px' }}>
          <h5 style={{ marginBottom: '16px', fontWeight: 600 }}>How to Verify</h5>
          {['Find the batch ID on the medicine packaging or QR code', 'Enter the batch ID in the verification tool', 'Our system checks the blockchain hash chain', 'You get a genuine/suspicious/counterfeit score instantly'].map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
              <p style={{ fontSize: '0.875rem', color: '#c5d8e8', margin: 0 }}>{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
