import { useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './OfficerDashboard.module.css';

function OfficerDashboard() {
  const [assignments] = useState([
    { id: 'VF-302', property: 'Victoria Crest Duplexes', status: 'pending', date: '2026-07-04' },
    { id: 'VF-303', property: 'Chevron Tollgate Apartment', status: 'under-review', date: '2026-07-05' },
    { id: 'VF-304', property: 'Ikoyi Crown Court', status: 'pending', date: '2026-07-05' }
  ]);

  const [urgentRequests] = useState([
    { id: 'URG-01', text: 'Validate land registry deed overlaps for Ikoyi asset.', time: '2h limit' },
    { id: 'URG-02', text: 'Confirm Site Survey measurements matches registry plans.', time: '5h limit' }
  ]);

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Verification Officer Dashboard</h1>
        <p className={styles.subtitle}>Audit pending property deeds, assign survey inspectors, and manage urgent review checklists.</p>
      </div>

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Today's Assignments" value="5" color="blue" />
        <DashboardCard title="Pending Cases" value="12" color="orange" />
        <DashboardCard title="Completed Audits" value="45" color="green" />
        <DashboardCard title="Conformity Accuracy" value="98%" color="purple" />
      </div>

      <div className={styles.widgetsGrid}>
        {/* Verification Queue */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Case Verification Queue</h3>
          <div className={styles.list}>
            {assignments.map(a => (
              <div key={a.id} className={styles.listItem}>
                <div>
                  <strong>{a.property}</strong>
                  <span className={styles.sub}>Case Ref: {a.id} • Target: {new Date(a.date).toLocaleDateString()}</span>
                </div>
                <span className={`${styles.badge} ${styles[`badge_${a.status}`]}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Urgent Actions checklist */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Urgent Registry Requests</h3>
          <div className={styles.urgentList}>
            {urgentRequests.map(urg => (
              <div key={urg.id} className={styles.urgentItem}>
                <div className={styles.urgHeader}>
                  <strong>{urg.text}</strong>
                  <span className={styles.urgTime}>{urg.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OfficerDashboard;
