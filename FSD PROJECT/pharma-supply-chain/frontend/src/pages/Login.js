import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { role: 'Admin', email: 'admin@pharma.com', password: 'admin123' },
    { role: 'Manufacturer', email: 'mfr@pharma.com', password: 'mfr123' },
    { role: 'Distributor', email: 'dist@pharma.com', password: 'dist123' },
    { role: 'Pharmacist', email: 'pharm@pharma.com', password: 'pharm123' },
    { role: 'Customer', email: 'cust@pharma.com', password: 'cust123' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(`/${user.role}`);
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (email, password) => {
    setForm({ email, password });
    setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      navigate(`/${user.role}`);
    } catch {
      setError('Demo login failed. Please seed the database first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>💊</div>
          <h2>PHARMA CHAIN</h2>
          <p>Supply Chain & Counterfeit Detection System</p>
        </div>

        {error && (
          <div className="alert-item alert-danger" style={{ marginBottom: '20px' }}>
            <span>⚠️</span><span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="Enter your email" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required placeholder="Enter your password" />
          </div>
          <button className="btn-primary-custom" type="submit" disabled={loading} style={{ width: '100%', padding: '12px', marginTop: '8px' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '24px', padding: '16px', background: 'var(--dark-3)', borderRadius: 'var(--radius-sm)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: 600 }}>QUICK DEMO LOGIN</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {demoAccounts.map(acc => (
              <button key={acc.role} onClick={() => quickLogin(acc.email, acc.password)}
                style={{ background: 'var(--dark-2)', border: '1px solid var(--border)', color: '#9bb8cc', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', cursor: 'pointer' }}>
                {acc.role}
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--secondary)' }}>Register</Link>
        </p>
      </div>
    </div>
  );
}
