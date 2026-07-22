import styles from './PropertyCard.module.css';

export default function PropertyCard({ property, onSave, isSaved, onViewDetails, actions }) {
  const {
    id,
    estimatedValue,
    price,
    title,
    city,
    state,
    bedrooms,
    bathrooms,
    trustScore,
    status,
    insuranceStatus,
    images,
    documents
  } = property;

  const displayPrice = estimatedValue ?? price ?? 0;
  
  const propertyImageDoc = documents?.find(doc => doc.documentType === 'PROPERTY_IMAGE' || doc.type === 'PROPERTY_IMAGE');
  const coverImg = images?.[0] || propertyImageDoc?.fileUrl || propertyImageDoc?.url || propertyImageDoc?.downloadUrl || 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80';

  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper}>
        <img
          src={coverImg}
          alt={title}
          className={styles.image}
          loading="lazy"
        />
        <div className={styles.badgeRow}>
          <span className={`badge ${status === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`}>
            {status === 'VERIFIED' ? 'Verified' : 'Pending Verification'}
          </span>
          {insuranceStatus && insuranceStatus !== 'none' && (
            <span className="badge badge-info">Insurance Available</span>
          )}
        </div>
      </div>
      
      <div className={styles.content}>
        <div className={styles.headerRow}>
          <span className={styles.price}>₦{Number(displayPrice).toLocaleString()}</span>
          <span className={styles.trustBadge}>Trust: {trustScore || 85}%</span>
        </div>
        
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.location}>{city}, {state}</p>
        
        <div className={styles.specs}>
          {bedrooms > 0 && <span>{bedrooms} Beds</span>}
          {bathrooms > 0 && <span>{bathrooms} Baths</span>}
        </div>
        
        <div className={styles.actionRow}>
          {actions ? actions : (
            <>
              <button
                className={`${styles.btn} ${styles.btnSave} ${isSaved ? styles.btnSaved : ''}`}
                onClick={(e) => { e.stopPropagation(); onSave(id); }}
                aria-label={isSaved ? 'Remove bookmark' : 'Bookmark property'}
              >
                {isSaved ? '❤ Saved' : '♡ Save'}
              </button>
              <button
                className={`${styles.btn} ${styles.btnDetails}`}
                onClick={() => onViewDetails(property)}
              >
                View Details
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
