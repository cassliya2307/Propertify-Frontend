import styles from './SellerStatCard.module.css';
import AnimatedCounter from '../../components/ui/AnimatedCounter.jsx';

export default function SellerStatCard({ title, value, subtitle, icon }) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <div className={styles.body}>
        <strong className={styles.value}>
          <AnimatedCounter value={value} />
        </strong>
        {subtitle && <span className={styles.sub}>{subtitle}</span>}
      </div>
    </div>
  );
}
