import styles from './StatusBadge.module.css';

/**
 * StatusBadge
 * status: 'verified' | 'pending' | 'rejected' | 'active' | 'inactive' | 'in-review' | 'low' | 'medium' | 'high'
 */
function StatusBadge({ status }) {
  const labelMap = {
    verified: 'Verified',
    pending: 'Pending',
    rejected: 'Rejected',
    active: 'Active',
    inactive: 'Inactive',
    'in-review': 'In Review',
    low: 'Low Risk',
    medium: 'Medium Risk',
    high: 'High Risk',
    completed: 'Completed',
    issued: 'Issued',
    claimed: 'Claimed',
  };

  const label = labelMap[status] || status;

  return (
    <span className={`${styles.badge} ${styles[status?.replace('-', '')] || ''}`}>
      <span className={styles.dot} aria-hidden="true" />
      {label}
    </span>
  );
}

export default StatusBadge;
