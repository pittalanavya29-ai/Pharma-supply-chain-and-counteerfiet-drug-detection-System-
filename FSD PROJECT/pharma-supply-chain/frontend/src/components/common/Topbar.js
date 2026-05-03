import React, { useState } from 'react';
import { useSocket } from '../../context/SocketContext';

export default function Topbar({ title }) {
  const { notifications, clearNotification, clearAll } = useSocket();
  const [showNotif, setShowNotif] = useState(false);

  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-right">
        <button onClick={() => setShowNotif(!showNotif)}
          style={{ background: 'none', border: 'none', color: '#9bb8cc', cursor: 'pointer', position: 'relative', fontSize: '1.2rem' }}>
          🔔
          {notifications.length > 0 && (
            <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--danger)', color: 'white', borderRadius: '50%', width: 16, height: 16, fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {notifications.length > 9 ? '9+' : notifications.length}
            </span>
          )}
        </button>

        {showNotif && (
          <div className="notif-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Live Notifications</span>
              <button onClick={clearAll} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem' }}>Clear all</button>
            </div>
            {notifications.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '20px 0' }}>No notifications</p>
            ) : (
              notifications.map(n => (
                <div key={n.id} className={`alert-item alert-${n.type}`} style={{ cursor: 'pointer' }} onClick={() => clearNotification(n.id)}>
                  <span>{n.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.8rem' }}>{n.message}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{n.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
