import { useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './BuyersAdminDashboard.module.css';

function BuyersAdminDashboard() {
  const [buyersList] = useState([
    { id: 'BUY-101', name: 'John Doe', email: 'john@buyer.com', progress: 'Escrow Held', value: 85000000 },
    { id: 'BUY-102', name: 'Jane Smith', email: 'jane@buyer.com', progress: 'Title Search', value: 120000000 },
    { id: 'BUY-103', name: 'Ahmed Ali', email: 'ahmed@buyer.com', progress: 'Underwriter Audit', value: 45000000 }
  ]);

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Buyer Portfolio Insights</h1>
        <p className={styles.subtitle}>Overview of client search activities, purchase pipelines, and held escrow balance allocations.</p>
      </div>

      <div className={styles.kpiGrid}>
        <DashboardCard title="Active Buyers" value="142" color="blue" />
        <DashboardCard title="Pending Purchases" value="12" color="purple" />
        <DashboardCard title="Average Bid Limit" value="₦4,500,000" color="green" />
        <DashboardCard title="Saved Properties" value="824" color="orange" />
      </div>

      <div className={styles.widgetsGrid}>
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Buyer Purchase Pipelines</h3>
          <div className={styles.list}>
            {buyersList.map(b => (
              <div key={b.id} className={styles.listItem}>
                <div>
                  <strong>{b.name}</strong>
                  <span className={styles.sub}>{b.email} • ID: {b.id}</span>
                </div>
                <div className={styles.rightInfo}>
                  <strong>₦{b.value.toLocaleString()}</strong>
                  <span className={styles.progressBadge}>{b.progress}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Recommended Properties Match Rate</h3>
          <div className={styles.matchStats}>
            <div className={styles.statRow}>
              <span>Lekki Phase 1 Residential</span>
              <strong>94% Match</strong>
            </div>
            <div className={styles.statRow}>
              <span>Ikeja GRA Office Complex</span>
              <strong>82% Match</strong>
            </div>
            <div className={styles.statRow}>
              <span>Ikoyi Waterfront Block</span>
              <strong>78% Match</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BuyersAdminDashboard;
