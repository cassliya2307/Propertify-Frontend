import styles from './DashboardOverview.module.css';

const REPORT_TEMPLATES = [
  { id: 'RPT-001', title: 'Monthly Platform Revenue Report', period: 'June 2026', status: 'ready' },
  { id: 'RPT-002', title: 'Verification Completion Rate Report', period: 'June 2026', status: 'ready' },
  { id: 'RPT-003', title: 'Trust Score Distribution Report', period: 'June 2026', status: 'generating' },
  { id: 'RPT-004', title: 'Insurance Claims Summary', period: 'Q2 2026', status: 'ready' },
  { id: 'RPT-005', title: 'User Registrations & Growth Report', period: 'June 2026', status: 'ready' },
  { id: 'RPT-006', title: 'Escrow Transactions Summary', period: 'June 2026', status: 'scheduled' },
];

const statusColors = {
  ready: '#16a34a',
  generating: '#d97706',
  scheduled: '#2563eb',
};

function AdminReportsPage() {
  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Platform Reports</h1>
        <p className={styles.subtitle}>
          Generate, schedule, and download comprehensive platform reports for auditing and analytics.
        </p>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard} style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Reports Generated</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>142</p>
          <p style={{ fontSize: '12px', color: '#16a34a', marginTop: 4 }}>+18 this month</p>
        </div>
        <div className={styles.kpiCard} style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Scheduled Reports</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>6</p>
          <p style={{ fontSize: '12px', color: '#2563eb', marginTop: 4 }}>Next: July 15</p>
        </div>
        <div className={styles.kpiCard} style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Data Coverage</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>98.7%</p>
          <p style={{ fontSize: '12px', color: '#16a34a', marginTop: 4 }}>All modules online</p>
        </div>
        <div className={styles.kpiCard} style={{ background: 'var(--color-surface)', borderRadius: 12, padding: '20px', border: '1px solid var(--color-border)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: 8 }}>Total Downloads</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)' }}>3,841</p>
          <p style={{ fontSize: '12px', color: '#16a34a', marginTop: 4 }}>+5.2% vs last month</p>
        </div>
      </div>

      <div style={{ marginTop: 24, background: 'var(--color-surface)', borderRadius: 12, border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Available Reports</h3>
          <button style={{ padding: '8px 16px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 8, fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}>
            + Schedule Report
          </button>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Title</th>
                <th>Period</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {REPORT_TEMPLATES.map(r => (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{r.id}</td>
                  <td>{r.title}</td>
                  <td style={{ color: 'var(--color-muted)' }}>{r.period}</td>
                  <td>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: statusColors[r.status], textTransform: 'capitalize', background: statusColors[r.status] + '18', padding: '3px 10px', borderRadius: 20 }}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <button
                      style={{ fontSize: '12px', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}
                      onClick={() => alert(`Downloading ${r.title}...`)}
                      disabled={r.status !== 'ready'}
                    >
                      {r.status === 'ready' ? 'Download PDF' : r.status === 'generating' ? 'In Progress...' : 'Scheduled'}
                    </button>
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

export default AdminReportsPage;
