import { useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './RegistryDashboard.module.css';

function RegistryDashboard() {
  const [registryRequests] = useState([
    { id: 'REG-601', property: 'Lekki Phase 1 Plot B', type: 'Title deed issue', date: '2026-07-01' },
    { id: 'REG-602', property: 'Banana Island Plot C', type: 'C of O certification', date: '2026-07-02' }
  ]);

  const [auditLogs] = useState([
    { time: '10 mins ago', action: 'Certificate of Occupancy issued', ref: 'REG-602' },
    { time: '1 hour ago', action: 'Title deed ownership updated', ref: 'REG-601' }
  ]);

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Land Registry Dashboard</h1>
        <p className={styles.subtitle}>Audit title registry indices, issue official Certificates of Occupancy (C of O), and log ownership updates.</p>
      </div>

      <div className={styles.kpiGrid}>
        <DashboardCard title="Search Queries" value="1,250" color="blue" />
        <DashboardCard title="C of O Issued" value="84" color="green" />
        <DashboardCard title="Title Requests" value="12" color="purple" />
        <DashboardCard title="Registry Updates" value="3" color="orange" />
      </div>

      <div className={styles.widgetsGrid}>
        {/* Registry Requests */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Title Certificate Requests Queue</h3>
          <div className={styles.list}>
            {registryRequests.map(r => (
              <div key={r.id} className={styles.listItem}>
                <div>
                  <strong>{r.property}</strong>
                  <span className={styles.sub}>Filing ID: {r.id} • Type: {r.type}</span>
                </div>
                <span className={styles.pendingBadge}>Processing</span>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Recent Registry Audit Trail</h3>
          <div className={styles.list}>
            {auditLogs.map((log, idx) => (
              <div key={idx} className={styles.listItem}>
                <div>
                  <strong>{log.action}</strong>
                  <span className={styles.sub}>Reference File: {log.ref}</span>
                </div>
                <span className={styles.timeSpan}>{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegistryDashboard;
