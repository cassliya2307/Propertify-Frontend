import styles from './OfferCard.module.css';

export default function OfferCard({ offer, onAccept, onReject, onCounter }) {
  const {
    id,
    propertyName,
    buyerName = 'Anonymous Buyer',
    buyerTrustScore = 85,
    amount,
    status = 'pending',
    date
  } = offer;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span className={styles.idLabel}>Offer #{id}</span>
          <h4 className={styles.title}>{propertyName}</h4>
        </div>
        <span className={`${styles.statusBadge} ${styles[`status_${status.toLowerCase()}`]}`}>
          {status}
        </span>
      </div>

      <div className={styles.details}>
        <div className={styles.buyerRow}>
          <div className={styles.buyerInfo}>
            <span className={styles.buyerLabel}>Buyer Client</span>
            <strong className={styles.buyerName}>{buyerName}</strong>
          </div>
          <div className={styles.scoreInfo}>
            <span className={styles.buyerLabel}>Trust Rating</span>
            <strong className={styles.scoreVal}>{buyerTrustScore}/100</strong>
          </div>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.priceLabel}>Offer Valuation</span>
          <strong className={styles.priceVal}>₦{Number(amount).toLocaleString()}</strong>
        </div>
      </div>

      {status === 'pending' && (
        <div className={styles.actions}>
          <button className={styles.rejectBtn} onClick={() => onReject && onReject(id)}>
            Reject
          </button>
          <button className={styles.counterBtn} onClick={() => onCounter && onCounter(id)}>
            Counter Offer
          </button>
          <button className={styles.acceptBtn} onClick={() => onAccept && onAccept(id)}>
            Accept
          </button>
        </div>
      )}
    </div>
  );
}
