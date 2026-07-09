import styles from './ListingCard.module.css';

export default function ListingCard({ listing, onEdit, onDelete, onViewDetails }) {
  const {
    id,
    title,
    city,
    state,
    price,
    status = 'active',
    trustScore = 80,
    verificationStatus = 'pending',
    viewsCount = 120,
    favoritesCount = 14,
    offersCount = 3,
    images
  } = listing;

  const coverImg = images && images.length > 0 ? images[0] : '/src/assets/hero-house.jpg';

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
          <strong className={styles.price}>₦{Number(price).toLocaleString()}</strong>
          <span className={styles.idLabel}>ID: #{id}</span>
        </div>

        {/* Quality Badges */}
        <div className={styles.badgeRow}>
          <div className={styles.scoreBadge}>
            <span className={styles.scoreLabel}>Trust Score</span>
            <strong className={styles.scoreVal}>{trustScore}/100</strong>
          </div>
          <div className={styles.verBadge}>
            <span className={styles.verLabel}>Verification</span>
            <span className={`${styles.verVal} ${styles[`ver_${verificationStatus.toLowerCase()}`]}`}>
              {verificationStatus}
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
          <button className={styles.primaryBtn} onClick={() => onViewDetails && onViewDetails(id)}>
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
