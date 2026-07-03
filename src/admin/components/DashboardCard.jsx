import styles from './DashboardCard.module.css';

/**
 * DashboardCard - KPI metric card
 * Props: title, value, change, changeType ('up'|'down'), icon, color
 */
function DashboardCard({ title, value, change, changeType = 'up', icon, color = 'green' }) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        <span className={`${styles.icon} ${styles[color]}`}>{icon}</span>
      </div>
      <div className={styles.value}>{value}</div>
      <div className={styles.footer}>
        <span className={`${styles.change} ${changeType === 'up' ? styles.up : styles.down}`}>
          {changeType === 'up' ? (
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="18 15 12 9 6 15"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          )}
          {change}
        </span>
        <span className={styles.period}>vs last month</span>
      </div>
    </div>
  );
}

export default DashboardCard;
