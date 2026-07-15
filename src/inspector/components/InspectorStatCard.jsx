import styles from './InspectorStatCard.module.css';
import AnimatedCounter from '../../components/ui/AnimatedCounter.jsx';

export default function InspectorStatCard({ title, value, description, icon, highlightColor = '#2563eb' }) {
  return (
    <div className={styles.card} style={{ borderLeft: `4px solid ${highlightColor}` }}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <div className={styles.body}>
        <strong className={styles.value}>
          <AnimatedCounter value={value} />
        </strong>
        {description && <span className={styles.description}>{description}</span>}
      </div>
    </div>
  );
}
