import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import {
  verificationService,
  propertiesService,
  notificationsService,
} from '../services/index.js';
import RegistryStatCard from './components/RegistryStatCard.jsx';
import styles from './RegistryDashboard.module.css';

// ── Sample data ───────────────────────────────────────────────────────────────

const SAMPLE_ACTIVITY = [
  { ref: 'LRG-2024-001', property: 'Lekki Gardens Phase 1, Plot 22', owner: 'Chief Emeka Okonkwo', status: 'approved',    date: '08 Jul 2026' },
  { ref: 'LRG-2024-002', property: 'Victoria Island Terrace B-4',   owner: 'Mrs. Adaeze Chukwu', status: 'pending',     date: '08 Jul 2026' },
  { ref: 'LRG-2024-003', property: 'Ikeja GRA Block 3, Unit 5',     owner: 'Alhaji Musa Ibrahim', status: 'processing', date: '07 Jul 2026' },
  { ref: 'LRG-2024-004', property: 'Ajah Waterfront Estate, Lot 9', owner: 'Dr. Funmi Adeleke',   status: 'approved',   date: '07 Jul 2026' },
  { ref: 'LRG-2024-005', property: 'Ikoyi Prime Tower, Apt 14B',    owner: 'Barr. Tunde Badmos',  status: 'rejected',   date: '06 Jul 2026' },
];

const SAMPLE_QUEUE = [
  { ref: 'QUE-880', property: 'Abuja FCT Plot 44A',        type: 'Transfer',    priority: 'High',   officer: 'Obi Nzelu'   },
  { ref: 'QUE-881', property: 'Port Harcourt GRA Lot 12',  type: 'Registration',priority: 'Normal', officer: 'A. Balogun'  },
  { ref: 'QUE-882', property: 'Kano Metropolitan Block 7', type: 'Certificate', priority: 'Urgent', officer: 'Y. Danjuma'  },
  { ref: 'QUE-883', property: 'Calabar Beach Estate',      type: 'Transfer',    priority: 'Normal', officer: 'E. Bassey'   },
];

const SYSTEM_NOTIFICATIONS = [
  { icon: '🔒', title: 'Security Alert', desc: 'Admin password changed for Audit account.', time: '2 mins ago',   color: '#dc2626' },
  { icon: '📋', title: 'New Submission', desc: 'LRG-2024-006 submitted for Abuja FCT Plot.', time: '14 mins ago', color: '#2563eb' },
  { icon: '✅', title: 'Approval Signed', desc: 'Ikoyi Prime Tower Apt 14B — digitally signed.', time: '1h ago', color: '#16a34a' },
  { icon: '⏰', title: 'SLA Warning',    desc: '3 registry requests approaching 72h deadline.', time: '2h ago',   color: '#d97706' },
];

const QUICK_ACTIONS = [
  {
    path: '/registry/transfers',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
        <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
      </svg>
    ),
    title: 'Review Transfer',
    desc: 'Approve or reject pending title transfer applications.',
  },
  {
    path: '/registry/certificates',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    ),
    title: 'Issue Certificate',
    desc: 'Generate and issue certified land title certificates.',
  },
  {
    path: '/registry/ownership',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    title: 'Search Property',
    desc: 'Search national ownership records by owner or parcel.',
  },
  {
    path: '/registry/queue',
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" />
      </svg>
    ),
    title: 'Open Registry Queue',
    desc: 'View and manage the full incoming applications queue.',
  },
];

// ── Status badge helper ───────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cls = {
    approved:   styles.approved,
    pending:    styles.pending,
    rejected:   styles.rejected,
    processing: styles.processing,
  }[status] || styles.pending;

  return <span className={`${styles.statusBadge} ${cls}`}>{status}</span>;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function RegistryDashboard() {
  const navigate  = useNavigate();
  const { user }  = useAuth();

  const [loading,      setLoading]      = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [totalProps,   setTotalProps]   = useState(0);
  const [, setActivity] = useState([]);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Officer';

  const today = new Date().toLocaleDateString('en-NG', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const [verRes, propRes, notifRes] = await Promise.allSettled([
          verificationService.list({ limit: 100 }),
          propertiesService.list({ limit: 100 }),
          notificationsService.list({ limit: 5 }),
        ]);

        if (cancelled) return;

        if (verRes.status === 'fulfilled' && verRes.value?.data) {
          const items = Array.isArray(verRes.value.data)
            ? verRes.value.data
            : verRes.value.data.items || [];
          setPendingCount(items.filter(i => i.status === 'pending').length || items.length);
        }

        if (propRes.status === 'fulfilled' && propRes.value?.data) {
          const items = Array.isArray(propRes.value.data)
            ? propRes.value.data
            : propRes.value.data.items || [];
          setTotalProps(items.length);
        }

        if (notifRes.status === 'fulfilled' && notifRes.value?.data) {
          const items = Array.isArray(notifRes.value.data)
            ? notifRes.value.data
            : notifRes.value.data.items || [];
          setActivity(items.slice(0, 5));
        }
      } catch (err) {
        console.error('RegistryDashboard fetch error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loader} />
      </div>
    );
  }

  return (
    <div className={styles.container}>

      {/* ── Hero ── */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>Welcome back, {firstName} 👋</h1>
          <p>Land Title Registry — Government of Nigeria</p>
          <span className={styles.heroDate}>{today}</span>
        </div>
        <div className={styles.heroActions}>
          <button className={styles.btnPrimary} onClick={() => navigate('/registry/queue')}>
            Review Pending
          </button>
          <button className={styles.btnOutline} onClick={() => navigate('/registry/certificates')}>
            Issue Certificate
          </button>
        </div>
      </section>

      {/* ── Stats Row ── */}
      <div className={styles.statsRow}>
        <RegistryStatCard
          label="Pending Registry Requests"
          value={pendingCount || 18}
          icon="📋"
          trend="+3 today"
          accent="#2563eb"
        />
        <RegistryStatCard
          label="Ownership Transfers Today"
          value={7}
          icon="🔄"
          trend="+2 from yesterday"
          accent="#7c3aed"
        />
        <RegistryStatCard
          label="Certificates Issued"
          value={84}
          icon="🏅"
          trend="This month"
          accent="#16a34a"
        />
        <RegistryStatCard
          label="Pending Approvals"
          value={12}
          icon="⏳"
          trend="Requires action"
          accent="#d97706"
        />
        <RegistryStatCard
          label="Rejected Requests"
          value={3}
          icon="❌"
          trend="This week"
          accent="#dc2626"
        />
      </div>

      {/* ── Main Grid (2fr + 1fr) ── */}
      <div className={styles.mainGrid}>

        {/* Recent Activity Table */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>Recent Registry Activity</div>
          <table className={styles.activityTable}>
            <thead>
              <tr>
                <th>Application Ref</th>
                <th>Property</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_ACTIVITY.map(row => (
                <tr key={row.ref}>
                  <td><code className={styles.refCode}>{row.ref}</code></td>
                  <td>{row.property}</td>
                  <td>{row.owner}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Actions Panel */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>Quick Actions</div>
          <div className={styles.quickGrid}>
            {QUICK_ACTIONS.map(action => (
              <div
                key={action.path}
                className={styles.quickTile}
                onClick={() => navigate(action.path)}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && navigate(action.path)}
              >
                <div className={styles.quickTileIcon}>{action.icon}</div>
                <div className={styles.quickTileTitle}>{action.title}</div>
                <div className={styles.quickTileDesc}>{action.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div className={styles.bottomRow}>

        {/* Registry Queue Overview */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>Registry Queue Overview</div>
          <table className={styles.activityTable}>
            <thead>
              <tr>
                <th>Ref</th>
                <th>Property</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Officer</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_QUEUE.map(row => (
                <tr key={row.ref}>
                  <td><code className={styles.refCode}>{row.ref}</code></td>
                  <td>{row.property}</td>
                  <td>{row.type}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${
                      row.priority === 'Urgent' ? styles.rejected :
                      row.priority === 'High'   ? styles.processing :
                      styles.pending
                    }`}>{row.priority}</span>
                  </td>
                  <td>{row.officer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* System Notifications */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>System Notifications</div>
          <div className={styles.notifList}>
            {SYSTEM_NOTIFICATIONS.map((n, idx) => (
              <div key={idx} className={styles.notifItem}>
                <div className={styles.notifIconWrap} style={{ background: `${n.color}18` }}>
                  <span>{n.icon}</span>
                </div>
                <div className={styles.notifBody}>
                  <div className={styles.notifTitle} style={{ color: n.color }}>{n.title}</div>
                  <div className={styles.notifDesc}>{n.desc}</div>
                  <div className={styles.notifTime}>{n.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
