import { useEffect, useState } from 'react';
import { propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import PropertyCard from './components/PropertyCard.jsx';
import styles from './BuyerSavedProperties.module.css';

function BuyerSavedProperties() {
  const [properties, setProperties] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProperties() {
      setIsLoading(true);
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success) {
          const favs = JSON.parse(localStorage.getItem('propertify_buyer_favorites') || '[]');
          setFavorites(favs);
          setProperties((res.data || []).filter(p => favs.includes(p.id)));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handleRemoveFavorite = (propId) => {
    const nextFavs = favorites.filter(id => id !== propId);
    setFavorites(nextFavs);
    localStorage.setItem('propertify_buyer_favorites', JSON.stringify(nextFavs));
    setProperties(prev => prev.filter(p => p.id !== propId));
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Saved Properties"
        subtitle="Manage your bookmarked real estate assets and monitor status adjustments."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : properties.length === 0 ? (
        <PortalEmptyState
          title="No bookmarked properties"
          description="Manage your bookmarked real estate assets and monitor status adjustments."
          actionLabel="Browse Properties"
          onAction={() => window.location.href = '/buyer/browse'}
        />
      ) : (
        <div className={styles.grid}>
          {properties.map(p => (
            <PropertyCard
              key={p.id}
              property={p}
              isSaved={true}
              onSave={handleRemoveFavorite}
              onViewDetails={() => window.location.href = '/buyer/browse'}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyerSavedProperties;
