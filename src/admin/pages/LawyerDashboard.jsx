import { useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './LawyerDashboard.module.css';

function LawyerDashboard() {
  const [reviews] = useState([
    { id: 'LR-501', property: 'Banana Island Block 3A', issue: 'Deed of Assignment verify signature matches.', type: 'Deed review' },
    { id: 'LR-502', property: 'Lekki Gardens Block C', issue: 'Court caveat filed on owner partition details.', type: 'Dispute audit' }
  ]);

  const [complianceAlerts] = useState([
    { id: 'AL-01', text: 'Land tax certificates verification compliance checklist updated.', severity: 'medium' },
    { id: 'AL-02', text: 'Critical: Double registry record found for Plot 14 Chevron Road.', severity: 'high' }
  ]);

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Legal Counsel Dashboard</h1>
        <p className={styles.subtitle}>Audit land title deeds legitimacy, resolve partition ownership disputes, and log legal compliance audits.</p>
      </div>

      <div className={styles.kpiGrid}>
        <DashboardCard title="Reviews Pending" value="8" color="blue" />
        <DashboardCard title="Active Disputes" value="2" color="red" />
        <DashboardCard title="Opinions Logged" value="45" color="green" />
        <DashboardCard title="Compliance Alerts" value="1" color="orange" />
      </div>

      <div className={styles.widgetsGrid}>
        {/* Reviews Queue */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Legal Reviews Registry Queue</h3>
          <div className={styles.list}>
            {reviews.map(r => (
              <div key={r.id} className={styles.listItem}>
                <div>
                  <strong>{r.property}</strong>
                  <span className={styles.sub}>Filing ID: {r.id} • Category: {r.type}</span>
                  <p className={styles.issueText}>{r.issue}</p>
                </div>
                <span className={styles.reviewBadge}>Awaiting Opinion</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Alerts */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Compliance Audits & Alerts</h3>
          <div className={styles.alertList}>
            {complianceAlerts.map(a => (
              <div key={a.id} className={styles.alertItem}>
                <div className={styles.alertHeader}>
                  <strong>{a.text}</strong>
                  <span className={`${styles.severityBadge} ${styles[`severity_${a.severity}`]}`}>{a.severity}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LawyerDashboard;
