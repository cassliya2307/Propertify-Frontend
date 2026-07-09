import styles from './VerificationCard.module.css';

export default function VerificationCard({ verification }) {
  const { id, propertyName, status, progress = 60, expectedDate, officerName, date } = verification;
  const lastUpdated = date || new Date().toISOString();

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span className={styles.id}>Filing ID: {id}</span>
          <h4 className={styles.name}>{propertyName}</h4>
        </div>
        <span className={`badge ${status === 'completed' || status === 'verified' ? 'badge-success' : 'badge-warning'}`}>
          {status || 'Pending'}
        </span>
      </div>

      <div className={styles.progressSection}>
        <div className={styles.progressLabels}>
          <span>Audit Progress</span>
          <span>{progress}%</span>
        </div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.label}>Assigned Officer</span>
          <span className={styles.val}>{officerName || 'Unassigned'}</span>
        </div>
        <div className={styles.meta}>
          <span className={styles.label}>Expected Date</span>
          <span className={styles.val}>{expectedDate ? new Date(expectedDate).toLocaleDateString() : 'Under review'}</span>
        </div>
        <div className={styles.meta}>
          <span className={styles.label}>Last Updated</span>
          <span className={styles.val}>{new Date(lastUpdated).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}
