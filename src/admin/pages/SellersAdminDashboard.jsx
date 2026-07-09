import { useState } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './SellersAdminDashboard.module.css';

function SellersAdminDashboard() {
  const [sellersList] = useState([
    { id: 'SEL-201', name: 'Alhaji Musa', email: 'musa@seller.com', listings: 12, sales: 85000000 },
    { id: 'SEL-202', name: 'Ngozi Okeke', email: 'ngozi@seller.com', listings: 8, sales: 120000000 },
    { id: 'SEL-203', name: 'Tunde Bakare', email: 'tunde@seller.com', listings: 4, sales: 45000000 }
  ]);

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Seller Portfolio Insights</h1>
        <p className={styles.subtitle}>Overview of property listing valuations, realized sales payout settlements, and seller performance metrics.</p>
      </div>

      <div className={styles.kpiGrid}>
        <DashboardCard title="Active Sellers" value="84" color="blue" />
        <DashboardCard title="Total Listings" value="340" color="purple" />
        <DashboardCard title="Realized Payouts" value="₦180,000,000" color="green" />
        <DashboardCard title="Sellers Commission" value="₦1,800,000" color="orange" />
      </div>

      <div className={styles.widgetsGrid}>
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Sellers Performance Queue</h3>
          <div className={styles.list}>
            {sellersList.map(s => (
              <div key={s.id} className={styles.listItem}>
                <div>
                  <strong>{s.name}</strong>
                  <span className={styles.sub}>{s.email} • ID: {s.id}</span>
                </div>
                <div className={styles.rightInfo}>
                  <strong>₦{s.sales.toLocaleString()}</strong>
                  <span className={styles.listBadge}>{s.listings} Active Listings</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Listing Performance Indicators</h3>
          <div className={styles.matchStats}>
            <div className={styles.statRow}>
              <span>Average Page Views/Listing</span>
              <strong>185 Views</strong>
            </div>
            <div className={styles.statRow}>
              <span>Average Favorites/Listing</span>
              <strong>34 Saves</strong>
            </div>
            <div className={styles.statRow}>
              <span>Average Escrow Lock Duration</span>
              <strong>6 Days</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SellersAdminDashboard;
