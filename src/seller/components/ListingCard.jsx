import styles from './ListingCard.module.css';

export default function ListingCard({ listing, onEdit, onDelete, onViewDetails, onRequestVerification }) {
  const {
    id,
    title,
    city,
    state,
    estimatedValue,
    price, // fallback if price is present in mock
    status = 'DRAFT',
    trustScore = 80,
    viewsCount = 120,
    favoritesCount = 14,
    offersCount = 3,
    documents
  } = listing;

  const displayPrice = estimatedValue ?? price ?? 0;
  
  const propertyImageDoc = documents?.find(doc => doc.documentType === 'PROPERTY_IMAGE' || doc.type === 'PROPERTY_IMAGE');
  const coverImg = propertyImageDoc?.fileUrl || propertyImageDoc?.url || propertyImageDoc?.downloadUrl || '/src/assets/hero-house.jpg';

  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper}>
        <img src={coverImg} alt={title} className={styles.image} />
        <span className={`${styles.statusBadge} ${styles[`status_${status.toLowerCase()}`]}`}>
          {status}
        </span>
      </div>

      <div className={styles.body}>
        <h4 className={styles.title}>{title}</h4>
        <p className={styles.location}>{city}, {state}</p>

        <div className={styles.priceRow}>
          <strong className={styles.price}>₦{Number(displayPrice).toLocaleString()}</strong>
          <span className={styles.idLabel}>ID: #{id?.slice(0,8)}</span>
        </div>

        {/* Quality Badges */}
        <div className={styles.badgeRow}>
          <div className={styles.scoreBadge}>
            <span className={styles.scoreLabel}>Trust Score</span>
            <strong className={styles.scoreVal}>{trustScore}/100</strong>
          </div>
          <div className={styles.verBadge}>
            <span className={styles.verLabel}>Verification</span>
            <span className={`${styles.verVal} ${styles[`ver_${status.toLowerCase()}`]}`}>
              {status}
            </span>
          </div>
        </div>

        {/* Traffic Statistics */}
        <div className={styles.statsRow}>
          <div className={styles.statCell}>
            <span className={styles.statIcon}>👁️</span>
            <strong>{viewsCount}</strong>
            <label>Views</label>
          </div>
          <div className={styles.statCell}>
            <span className={styles.statIcon}>❤️</span>
            <strong>{favoritesCount}</strong>
            <label>Saves</label>
          </div>
          <div className={styles.statCell}>
            <span className={styles.statIcon}>📥</span>
            <strong>{offersCount}</strong>
            <label>Offers</label>
          </div>
        </div>

        {/* Card Actions */}
        <div className={styles.actions}>
          <button className={styles.secondaryBtn} onClick={() => onEdit && onEdit(id)}>
            Edit
          </button>
          <button className={styles.dangerBtn} onClick={() => onDelete && onDelete(id)}>
            Delete
          </button>
          {status !== 'VERIFIED' && status !== 'VERIFICATION_PENDING' && (
            <button className={styles.primaryBtn} onClick={() => onRequestVerification && onRequestVerification(id, title)} style={{backgroundColor: '#e67e22', color: '#fff'}}>
              Pay Verification Fee
            </button>
          )}
          <button className={styles.primaryBtn} onClick={() => onViewDetails && onViewDetails(id)}>
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
