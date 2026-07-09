import { useState } from 'react';
import styles from './DashboardOverview.module.css';

const NOTIFICATIONS = [
  { id: 1, title: 'New verification request submitted', message: 'Property PROP-0158 requires document review.', time: '5 min ago', type: 'info', unread: true },
  { id: 2, title: 'Insurance claim approved', message: 'Claim CLM-2041 payout of ₦2.4M approved.', time: '30 min ago', type: 'success', unread: true },
  { id: 3, title: 'System security alert', message: '3 failed login attempts detected from IP 41.0.22.113.', time: '2 hours ago', type: 'warning', unread: true },
  { id: 4, title: 'Trust score recalculation complete', message: '340 properties re-scored in batch evaluation engine.', time: '4 hours ago', type: 'info', unread: false },
  { id: 5, title: 'New user registration', message: 'Buyer account registered: chioma.eze@email.com', time: '5 hours ago', type: 'info', unread: false },
  { id: 6, title: 'Escrow funds released', message: 'Escrow ESC-0022 ₦45M released to seller on completion.', time: '1 day ago', type: 'success', unread: false },
];

const typeColors = {
  info: '#2563eb',
  success: '#16a34a',
  warning: '#d97706',
  error: '#dc2626',
};

function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [filter, setFilter] = useState('all');

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  const markRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  const dismiss = (id) => setNotifications(prev => prev.filter(n => n.id !== id));

  const filtered = filter === 'unread' ? notifications.filter(n => n.unread) : notifications;
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <div className={styles.container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className={styles.title}>Notifications</h1>
          <p className={styles.subtitle}>Platform-wide alerts, system events, and important activity updates.</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            style={{ padding: '8px 16px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 8, fontSize: '13px', cursor: 'pointer', fontWeight: 500, marginTop: 4 }}
          >
            Mark all as read ({unreadCount})
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 16, marginBottom: 20 }}>
        {['all', 'unread'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', fontSize: '13px', fontWeight: 500, borderRadius: 20, cursor: 'pointer',
              background: filter === f ? 'var(--color-primary)' : 'var(--color-surface)',
              color: filter === f ? '#fff' : 'var(--color-muted)',
              border: `1px solid ${filter === f ? 'var(--color-primary)' : 'var(--color-border)'}`,
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-muted)' }}>
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 16 }}>
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <p style={{ fontWeight: 500 }}>No notifications to display.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(n => (
            <div
              key={n.id}
              style={{
                background: n.unread ? 'var(--color-primary-50, #eff6ff)' : 'var(--color-surface)',
                border: `1px solid ${n.unread ? 'var(--color-primary-200, #bfdbfe)' : 'var(--color-border)'}`,
                borderRadius: 12, padding: '16px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16,
              }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flex: 1 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: typeColors[n.type], flexShrink: 0, marginTop: 4 }} />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '14px', color: 'var(--color-text)' }}>{n.title}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-muted)' }}>{n.message}</p>
                  <p style={{ margin: '6px 0 0', fontSize: '11px', color: 'var(--color-muted)' }}>{n.time}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                {n.unread && (
                  <button onClick={() => markRead(n.id)} style={{ fontSize: '12px', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                    Mark read
                  </button>
                )}
                <button onClick={() => dismiss(n.id)} style={{ fontSize: '12px', color: 'var(--color-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminNotificationsPage;
