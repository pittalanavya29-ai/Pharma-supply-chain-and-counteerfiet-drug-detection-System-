import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const navConfig = {
  manufacturer: [
    { icon: '📊', label: 'Dashboard', page: 'dashboard' },
    { icon: '💊', label: 'My Drugs', page: 'drugs' },
    { icon: '📦', label: 'Batches', page: 'batches' },
    { icon: '➕', label: 'Register Drug', page: 'register-drug' },
    { icon: '🆕', label: 'New Batch', page: 'new-batch' },
  ],
  distributor: [
    { icon: '📊', label: 'Dashboard', page: 'dashboard' },
    { icon: '📦', label: 'My Batches', page: 'batches' },
    { icon: '🔍', label: 'Verify Batch', page: 'verify' },
    { icon: '🚚', label: 'Transfer', page: 'transfer' },
    { icon: '🗺️', label: 'Supply Chain', page: 'supply-chain' },
  ],
  pharmacist: [
    { icon: '📊', label: 'Dashboard', page: 'dashboard' },
    { icon: '📦', label: 'Inventory', page: 'batches' },
    { icon: '🔍', label: 'Verify Drug', page: 'verify' },
    { icon: '🚨', label: 'Alerts', page: 'alerts' },
    { icon: '🗺️', label: 'Track Chain', page: 'supply-chain' },
  ],
  customer: [
    { icon: '🔍', label: 'Verify Drug', page: 'verify' },
    { icon: '🗺️', label: 'Track Journey', page: 'supply-chain' },
    { icon: '📋', label: 'My Verifications', page: 'history' },
  ],
  admin: [
    { icon: '📊', label: 'Analytics', page: 'dashboard' },
    { icon: '👥', label: 'Users', page: 'users' },
    { icon: '💊', label: 'All Drugs', page: 'drugs' },
    { icon: '📦', label: 'All Batches', page: 'batches' },
    { icon: '🚨', label: 'Alerts', page: 'alerts' },
    { icon: '📋', label: 'Audit Logs', page: 'audit-logs' },
  ],
};

export default function Sidebar({ activePage, setActivePage }) {
  const { user, logout } = useAuth();
  const { notifications } = useSocket();
  const unread = notifications.length;
  const links = navConfig[user?.role] || [];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>💊</div>
        <h4>PHARMA CHAIN</h4>
        <p>Supply Chain System</p>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {links.map(link => (
          <button key={link.page} className={`sidebar-link ${activePage === link.page ? 'active' : ''}`}
            onClick={() => setActivePage(link.page)}>
            <span className="icon">{link.icon}</span>
            <span>{link.label}</span>
            {link.page === 'alerts' && unread > 0 && (
              <span style={{ marginLeft: 'auto', background: 'var(--danger)', color: 'white', borderRadius: '20px', padding: '1px 8px', fontSize: '0.7rem' }}>{unread}</span>
            )}
          </button>
        ))}
      </nav>

      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role}</div>
          </div>
        </div>
        <button onClick={logout} className="sidebar-link" style={{ color: 'var(--danger)', width: '100%' }}>
          <span className="icon">🚪</span><span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
