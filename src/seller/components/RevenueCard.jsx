import styles from './RevenueCard.module.css';

export default function RevenueCard({ title, amount, subtitle, trendValue, isPositive = true }) {
  return (
    <div className={styles.card}>
      <span className={styles.label}>{title}</span>
      <div className={styles.valueRow}>
        <strong className={styles.value}>₦{Number(amount).toLocaleString()}</strong>
        {trendValue && (
          <span className={`${styles.trendBadge} ${isPositive ? styles.positive : styles.negative}`}>
            {isPositive ? '↑' : '↓'} {trendValue}
          </span>
        )}
      </div>
      {subtitle && <span className={styles.subtext}>{subtitle}</span>}
    </div>
  );
}
