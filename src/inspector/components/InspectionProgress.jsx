import styles from './InspectionProgress.module.css';

export default function InspectionProgress({ current = 0, total = 9 }) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className={styles.progressBlock}>
      <div className={styles.meta}>
        <span className={styles.label}>Inspection Tasks Completed</span>
        <strong className={styles.ratio}>{current} / {total} ({percentage}%)</strong>
      </div>
      <div className={styles.track}>
        <div className={styles.bar} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
