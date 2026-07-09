import styles from './RegistryQueueTable.module.css';

export default function RegistryQueueTable({ queue = [], onSelect }) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Application Ref</th>
            <th>Property Details</th>
            <th>Current Owner</th>
            <th>Proposed Buyer</th>
            <th>Submission Date</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Verification Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {queue.map(item => (
            <tr key={item.id}>
              <td className={styles.mono}>#{item.id}</td>
              <td>
                <div className={styles.propBlock}>
                  <strong>{item.propertyName}</strong>
                  <span>{item.address || 'Lekki Phase 1'}</span>
                </div>
              </td>
              <td>{item.ownerName || 'Current Owner'}</td>
              <td>{item.buyerName || 'Proposed Buyer'}</td>
              <td>{new Date(item.dateSubmitted || Date.now()).toLocaleDateString()}</td>
              <td>
                <span className={`${styles.prio} ${styles[item.priority?.toLowerCase() || 'medium']}`}>
                  {item.priority || 'Medium'}
                </span>
              </td>
              <td>
                <span className={`${styles.status} ${styles[item.status?.toLowerCase() || 'pending']}`}>
                  {item.status}
                </span>
              </td>
              <td>
                <span className={styles.verifyTag}>GPS Cleared</span>
              </td>
              <td>
                <button className={styles.btn} onClick={() => onSelect && onSelect(item.id)}>
                  Review
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
