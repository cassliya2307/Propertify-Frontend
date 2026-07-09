import { useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './InspectorDashboard.module.css';

function InspectorDashboard() {
  const [gpsCheckin, setGpsCheckin] = useState('Standby');
  const [inspections] = useState([
    { id: 'INS-401', address: 'Plot 4, Admiralty Way, Lekki', time: '10:00 AM', status: 'checked-in' },
    { id: 'INS-402', address: 'Block C, Banana Island Gate', time: '02:30 PM', status: 'assigned' }
  ]);

  const handleSimulateGPS = () => {
    setGpsCheckin('Location Pin verified: 6.4281° N, 3.4219° E');
    alert('Simulated GPS check-in recorded on land survey coordinates ledger.');
  };

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Field Inspector Dashboard</h1>
        <p className={styles.subtitle}>Verify physical land boundary markers, upload photo evidence logs, and verify survey coordinates.</p>
      </div>

      <div className={styles.kpiGrid}>
        <DashboardCard title="Today's Visits" value="3" color="blue" />
        <DashboardCard title="Completed Audits" value="24" color="green" />
        <DashboardCard title="Photos Logs Uploaded" value="148" color="purple" />
        <DashboardCard title="Success Rating" value="96%" color="orange" />
      </div>

      <div className={styles.widgetsGrid}>
        {/* GPS Check-in simulator */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>GPS Registry Check-In</h3>
          <p className={styles.desc}>Audit verification officers must check-in on-site to verify physical boundary pegs matches coordinates.</p>
          <div className={styles.gpsPanel}>
            <button className={styles.checkinBtn} onClick={handleSimulateGPS}>
              Verify On-Site Location GPS
            </button>
            <span className={styles.gpsStatus}>{gpsCheckin}</span>
          </div>
        </div>

        {/* Inspections list */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Today's Inspections Route</h3>
          <div className={styles.list}>
            {inspections.map(i => (
              <div key={i.id} className={styles.listItem}>
                <div>
                  <strong>{i.address}</strong>
                  <span className={styles.sub}>Time: {i.time} • ID: {i.id}</span>
                </div>
                <span className={`${styles.badge} ${styles[`badge_${i.status}`]}`}>{i.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default InspectorDashboard;
