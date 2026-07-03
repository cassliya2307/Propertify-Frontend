import styles from './TrustPanel.module.css';

function TrustPanel() {
  const stats = [
    {
      icon: '✓',
      value: '12,458+',
      label: 'Properties Verified'
    },
    {
      icon: '✓',
      value: '₦8.7 Billion',
      label: 'Protected Transactions'
    },
    {
      icon: '✓',
      value: '98.7%',
      label: 'Verification Accuracy'
    },
    {
      icon: '✓',
      value: '4.9/5',
      label: 'Customer Trust Rating'
    }
  ];

  const activities = [
    {
      property: 'Lekki Phase I Duplex',
      status: 'Verified',
      score: 86
    },
    {
      property: 'Victoria Island Apartment',
      status: 'Pending',
      score: 74
    },
    {
      property: 'Ikoyi Mansion',
      status: 'Verified',
      score: 94
    }
  ];

  return (
    <div className={styles.panel}>
      <div className={styles.statsCard}>
        <div className={styles.statsGrid}>
          {stats.map((stat, index) => (
            <div key={index} className={styles.stat}>
              <span className={styles.statIcon}>{stat.icon}</span>
              <div>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.activityCard}>
        <h3 className={styles.activityTitle}>Recent Verification Activity</h3>
        <div className={styles.activityList}>
          {activities.map((item, index) => (
            <div key={index} className={styles.activityItem}>
              <div className={styles.activityContent}>
                <div className={styles.propertyName}>{item.property}</div>
                <div className={styles.activityMeta}>
                  <span className={`${styles.badge} ${styles[item.status.toLowerCase()]}`}>
                    {item.status}
                  </span>
                  <span className={styles.score}>{item.score}/100</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrustPanel;
