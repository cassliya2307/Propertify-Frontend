import styles from './DisputeCard.module.css';

export default function DisputeCard({ dispute, onResolve }) {
  const {
    id,
    propertyName = 'Lekki Gardens Plot 14',
    parties = 'Seller Owner vs State Government',
    issue = 'Overlapping coordinate boundary peg matching claims',
    status = 'open',
    resolution = 'Under negotiation'
  } = dispute;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span className={styles.idLabel}>DISPUTE ID: #{id}</span>
          <h4 className={styles.title}>{propertyName}</h4>
        </div>
        <span className={`${styles.status} ${styles[status.toLowerCase()]}`}>{status}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.row}>
          <label>Involved Parties</label>
          <strong>{parties}</strong>
        </div>
        <div className={styles.row}>
          <label>Litigation Issue</label>
          <p>{issue}</p>
        </div>
        <div className={styles.row}>
          <label>Resolution Status</label>
          <strong>{resolution}</strong>
        </div>
      </div>

      {status === 'open' && (
        <button className={styles.btn} onClick={() => onResolve && onResolve(id)}>
          Mark as Resolved
        </button>
      )}
    </div>
  );
}
