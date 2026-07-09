import styles from './InsuranceCard.module.css';

export default function InsuranceCard({ policy, onRenew, onDownload }) {
  const { id, provider, coverageAmount, premiumAmount, endDate, status } = policy;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span className={styles.id}>Policy ID: {id}</span>
          <h4 className={styles.provider}>{provider}</h4>
        </div>
        <span className={`badge ${status === 'active' ? 'badge-success' : 'badge-warning'}`}>
          {status || 'Active'}
        </span>
      </div>

      <div className={styles.details}>
        <div className={styles.row}>
          <span className={styles.label}>Coverage Limit</span>
          <strong className={styles.value}>₦{Number(coverageAmount).toLocaleString()}</strong>
        </div>
        {premiumAmount && (
          <div className={styles.row}>
            <span className={styles.label}>Premium</span>
            <span className={styles.valueMinor}>₦{Number(premiumAmount).toLocaleString()}</span>
          </div>
        )}
        <div className={styles.row}>
          <span className={styles.label}>Expiration Date</span>
          <span className={styles.valueMinor}>{new Date(endDate).toLocaleDateString()}</span>
        </div>
      </div>

      <div className={styles.buttonGroup}>
        <button className={styles.renewBtn} onClick={() => onRenew && onRenew(id)}>
          Renew Policy
        </button>
        <button className={styles.downloadBtn} onClick={() => onDownload && onDownload(id)}>
          Download Certificate
        </button>
      </div>
    </div>
  );
}
