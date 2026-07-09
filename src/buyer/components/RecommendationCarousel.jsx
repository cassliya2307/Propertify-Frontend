import PropertyCard from './PropertyCard.jsx';
import styles from './RecommendationCarousel.module.css';

export default function RecommendationCarousel({ properties = [], favorites = [], onSave, onViewDetails }) {
  if (properties.length === 0) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Recommended Properties</h2>
          <p className={styles.subheading}>Handpicked properties verified for secure transactions</p>
        </div>
      </div>
      <div className={styles.carousel}>
        {properties.map(p => (
          <div key={p.id} className={styles.slide}>
            <PropertyCard
              property={p}
              isSaved={favorites.includes(p.id)}
              onSave={onSave}
              onViewDetails={onViewDetails}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
