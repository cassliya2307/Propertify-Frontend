import styles from './RegistryStatusCard.module.css';

export default function RegistryStatusCard({ registryItem }) {
  const {
    id,
    propertyName = 'Lekki Gardens Plot 14',
    status = 'Submitted',
    expectedDate = '2026-07-30',
    progress = 40
  } = registryItem;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span className={styles.idLabel}>SUBMISSION REF: #{id}</span>
          <h4 className={styles.title}>{propertyName}</h4>
        </div>
        <span className={`${styles.status} ${styles[status.toLowerCase()]}`}>{status}</span>
      </div>

      <div className={styles.progressSection}>
        <div className={styles.progressMeta}>
          <span>Registry Sync Progress</span>
          <strong>{progress}%</strong>
        </div>
        <div className={styles.track}>
          <div className={styles.bar} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className={styles.footer}>
        <span>Expected Completion Date: <strong>{new Date(expectedDate).toLocaleDateString()}</strong></span>
      </div>
    </div>
  );
}
