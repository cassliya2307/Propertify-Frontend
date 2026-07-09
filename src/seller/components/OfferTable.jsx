import styles from './OfferTable.module.css';

export default function OfferTable({ offers = [], onAccept, onReject, onCounter }) {
  if (offers.length === 0) {
    return <p className={styles.empty}>No active offers logged yet.</p>;
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Property</th>
            <th>Buyer Name</th>
            <th>Trust Score</th>
            <th>Offer Amount</th>
            <th>Status</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {offers.map(o => (
            <tr key={o.id} className={styles.row}>
              <td>
                <strong className={styles.propName}>{o.propertyName}</strong>
                <span className={styles.idLabel}>ID: #{o.propertyId}</span>
              </td>
              <td>
                <span className={styles.buyerName}>{o.buyerName || 'Verified Client'}</span>
              </td>
              <td>
                <strong className={styles.scoreVal}>{o.buyerTrustScore || 85}/100</strong>
              </td>
              <td>
                <strong className={styles.amount}>₦{Number(o.amount).toLocaleString()}</strong>
              </td>
              <td>
                <span className={`${styles.statusBadge} ${styles[`status_${o.status.toLowerCase()}`]}`}>
                  {o.status}
                </span>
              </td>
              <td style={{ textAlign: 'right' }}>
                {o.status === 'pending' ? (
                  <div className={styles.actions}>
                    <button className={styles.rejectBtn} onClick={() => onReject && onReject(o.id)}>
                      Reject
                    </button>
                    <button className={styles.counterBtn} onClick={() => onCounter && onCounter(o.id)}>
                      Counter
                    </button>
                    <button className={styles.acceptBtn} onClick={() => onAccept && onAccept(o.id)}>
                      Accept
                    </button>
                  </div>
                ) : (
                  <span className={styles.statusClosed}>Decision Logged</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
