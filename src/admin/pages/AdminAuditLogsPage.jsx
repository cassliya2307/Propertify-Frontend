import styles from './DashboardOverview.module.css';

const AUDIT_LOGS = [
  { id: 'LOG-9841', action: 'User Login', actor: 'admin@propertyify.com', ip: '197.211.45.90', time: '2 min ago', level: 'info' },
  { id: 'LOG-9840', action: 'Property Approved', actor: 'officer@propertyify.com', ip: '197.211.45.22', time: '15 min ago', level: 'success' },
  { id: 'LOG-9839', action: 'Trust Score Updated', actor: 'system', ip: 'internal', time: '1 hour ago', level: 'info' },
  { id: 'LOG-9838', action: 'Login Failed (3x)', actor: 'unknown@mail.com', ip: '41.0.22.113', time: '2 hours ago', level: 'warning' },
  { id: 'LOG-9837', action: 'Certificate Issued', actor: 'registry@propertyify.com', ip: '197.211.45.11', time: '3 hours ago', level: 'success' },
  { id: 'LOG-9836', action: 'Document Deleted', actor: 'admin@propertyify.com', ip: '197.211.45.90', time: '4 hours ago', level: 'warning' },
  { id: 'LOG-9835', action: 'Database Backup', actor: 'system', ip: 'internal', time: '6 hours ago', level: 'info' },
  { id: 'LOG-9834', action: 'User Suspended', actor: 'admin@propertyify.com', ip: '197.211.45.90', time: '8 hours ago', level: 'danger' },
];

const levelColors = {
  info: '#2563eb',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
};

function AdminAuditLogsPage() {
  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Audit Logs</h1>
        <p className={styles.subtitle}>
          Full security audit trail — all user actions, system events, and access attempts are recorded here.
        </p>
      </div>

      <div className={styles.kpiGrid}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Total Events Today</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>1,248</p>
          <p style={{ fontSize: '12px', color: '#16a34a', marginTop: 4 }}>Normal activity level</p>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Security Warnings</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>3</p>
          <p style={{ fontSize: '12px', color: '#d97706', marginTop: 4 }}>Requires review</p>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Failed Logins</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>7</p>
          <p style={{ fontSize: '12px', color: '#dc2626', marginTop: 4 }}>Within 24h window</p>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>System Events</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>84</p>
          <p style={{ fontSize: '12px', color: '#16a34a', marginTop: 4 }}>All automated</p>
        </div>
      </div>

      <div style={{ marginTop: 24, background: 'var(--color-surface)', borderRadius: 12, border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Recent Security Events</h3>
          <button style={{ padding: '8px 16px', background: 'var(--color-surface-alt, #f1f5f9)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}>
            Export Logs
          </button>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Action</th>
                <th>Actor</th>
                <th>IP Address</th>
                <th>Time</th>
                <th>Level</th>
              </tr>
            </thead>
            <tbody>
              {AUDIT_LOGS.map(log => (
                <tr key={log.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{log.id}</td>
                  <td style={{ fontWeight: 500 }}>{log.action}</td>
                  <td style={{ color: 'var(--color-muted)', fontSize: '13px' }}>{log.actor}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-muted)' }}>{log.ip}</td>
                  <td style={{ color: 'var(--color-muted)', fontSize: '12px' }}>{log.time}</td>
                  <td>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: levelColors[log.level], background: levelColors[log.level] + '18', padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' }}>
                      {log.level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminAuditLogsPage;
