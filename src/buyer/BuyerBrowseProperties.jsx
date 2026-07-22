import { useState, useEffect, useMemo } from 'react';
import { propertiesService, verificationService, paymentsService } from '../services/index.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import PropertyCard from './components/PropertyCard.jsx';
import styles from './BuyerBrowseProperties.module.css';

function BuyerBrowseProperties() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minScore, setMinScore] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Compare & favorites states
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('propertify_buyer_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [compareList, setCompareList] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'compare' | 'map'
  const [toast, setToast] = useState('');

  useEffect(() => {
    async function loadProperties() {
      setIsLoading(true);
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success) setProperties(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handleFavoriteToggle = (propId) => {
    let nextFavs;
    if (favorites.includes(propId)) {
      nextFavs = favorites.filter(id => id !== propId);
    } else {
      nextFavs = [...favorites, propId];
    }
    setFavorites(nextFavs);
    localStorage.setItem('propertify_buyer_favorites', JSON.stringify(nextFavs));
  };

  const handleCompareToggle = (prop) => {
    if (compareList.some(item => item.id === prop.id)) {
      setCompareList(prev => prev.filter(item => item.id !== prop.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare a maximum of 3 properties side-by-side.');
        return;
      }
      setCompareList(prev => [...prev, prop]);
    }
  };

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handlePurchase = async (prop) => {
    if (!confirm(`Are you sure you want to purchase ${prop.title}?`)) return;
    setIsLoading(true);
    try {
      const res = await paymentsService.create({
        purpose: 'PROPERTY_PURCHASE',
        entityId: prop.id,
        amount: prop.estimatedValue || 1000000, // fallback amount if not set
        customerEmail: user?.email || 'buyer@propertify.com',
        userId: user?.id || 'mock-user-id'
      });
      if (res.success && res.data?.paymentReference) {
        await paymentsService.simulateWebhook({
          event: 'charge.success',
          reference: res.data.paymentReference,
          providerReference: 'mock_tx_' + Date.now(),
          channel: 'card'
        });
        alert('Property purchase completed successfully!');
        window.location.reload();
      } else {
        alert('Failed to initiate purchase.');
      }
    } catch (err) {
      console.error(err);
      alert('Error during purchase flow.');
    } finally {
      setIsLoading(false);
    }
  };



  const handleRequestInspection = (prop) => {
    alert(`Inspection session requested for property ${prop.title}. A Verification Officer will be assigned soon.`);
  };

  const filtered = useMemo(() => {
    return properties.filter(p => {
      const matchSearch = p.title?.toLowerCase().includes(search.toLowerCase()) ||
                          p.city?.toLowerCase().includes(search.toLowerCase()) ||
                          p.state?.toLowerCase().includes(search.toLowerCase());
      
      const priceVal = Number(p.estimatedValue ?? (p.estimatedValue ?? p.price ?? 0) ?? 0);
      const matchMinPrice = minPrice === '' || priceVal >= Number(minPrice);
      const matchMaxPrice = maxPrice === '' || priceVal <= Number(maxPrice);
      
      const scoreVal = Number(p.trustScore || 0);
      const matchScore = minScore === '' || scoreVal >= Number(minScore);

      return matchSearch && matchMinPrice && matchMaxPrice && matchScore;
    });
  }, [properties, search, minPrice, maxPrice, minScore]);

  return (
    <div className={styles.container}>
      {toast && <div className={styles.toast}>{toast}</div>}

      <PortalHeader
        title="Browse Properties"
        subtitle="Search and audit premium registered real estate properties, request verifications, or compare listings."
        actions={
          <div className={styles.viewModes}>
            <button className={viewMode === 'grid' ? styles.modeActive : ''} onClick={() => setViewMode('grid')}>
              Grid View
            </button>
            <button className={viewMode === 'compare' ? styles.modeActive : ''} onClick={() => setViewMode('compare')}>
              Compare ({compareList.length})
            </button>
            <button className={viewMode === 'map' ? styles.modeActive : ''} onClick={() => setViewMode('map')}>
              Map View
            </button>
          </div>
        }
      />

      {/* Grid Mode */}
      {viewMode === 'grid' && (
        <>
          {/* Advanced Search Filter Toolbar */}
          <div className={styles.filterCard}>
            <div className={styles.searchRow}>
              <div className={styles.inputWrapper}>
                <input
                  type="search"
                  placeholder="Search city, state, or asset title..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
              <input
                type="number"
                placeholder="Min Price (NGN)"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                className={styles.numInput}
              />
              <input
                type="number"
                placeholder="Max Price (NGN)"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className={styles.numInput}
              />
              <select
                value={minScore}
                onChange={e => setMinScore(e.target.value)}
                className={styles.selectInput}
              >
                <option value="">Any Trust Score</option>
                <option value="90">90+ Excellent</option>
                <option value="80">80+ Very Good</option>
                <option value="70">70+ Audited</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <PortalLoadingSkeleton rows={4} />
          ) : filtered.length === 0 ? (
            <PortalEmptyState
              title="No properties found"
              description="We couldn't find matching records. Try adjusting filters or searching other keywords."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearch('');
                setMinPrice('');
                setMaxPrice('');
                setMinScore('');
              }}
            />
          ) : (
            <div className={styles.grid}>
              {filtered.map(p => {
                const isFav = favorites.includes(p.id);
                const isComp = compareList.some(item => item.id === p.id);
                return (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    isSaved={isFav}
                    onSave={handleFavoriteToggle}
                    onViewDetails={handleRequestInspection}
                    actions={
                      <div className={styles.actions}>
                        <button
                          className={`${styles.compareBtn} ${isComp ? styles.compareActive : ''}`}
                          onClick={() => handleCompareToggle(p)}
                        >
                          {isComp ? 'Remove Compare' : 'Compare'}
                        </button>
                        <button
                          className={styles.verifyBtn}
                          onClick={() => handlePurchase(p)}
                        >
                          Purchase
                        </button>
                        <button
                          className={styles.verifyBtn}
                          onClick={() => alert('Generating Insurance Quote...')}
                        >
                          Insurance Quote
                        </button>
                        <button
                          className={styles.inspectBtn}
                          onClick={() => handleRequestInspection(p)}
                        >
                          Book Tour
                        </button>
                      </div>
                    }
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Compare Mode */}
      {viewMode === 'compare' && (
        <div className={styles.compareWrapper}>
          {compareList.length === 0 ? (
            <p className={styles.emptyCompare}>Select properties in grid view to compare side-by-side.</p>
          ) : (
            <div className={styles.compareGrid} style={{ gridTemplateColumns: `repeat(${compareList.length}, 1fr)` }}>
              {compareList.map(p => (
                <div key={p.id} className={styles.compareColumn}>
                  <div className={styles.compareHeader}>
                    <h3>{p.title}</h3>
                    <button className={styles.removeCompBtn} onClick={() => handleCompareToggle(p)}>Remove</button>
                  </div>
                  <div className={styles.compareBody}>
                    <div className={styles.compareRow}>
                      <label>Valuation Price</label>
                      <span>₦{Number(p.estimatedValue ?? (p.estimatedValue ?? p.price ?? 0) ?? 0).toLocaleString()}</span>
                    </div>
                    <div className={styles.compareRow}>
                      <label>State & City</label>
                      <span>{p.city}, {p.state}</span>
                    </div>
                    <div className={styles.compareRow}>
                      <label>Trust Score</label>
                      <strong className={styles.scoreText}>{p.trustScore || 85}/100</strong>
                    </div>
                    <div className={styles.compareRow}>
                      <label>Registry Status</label>
                      <span className={styles.verifyStatusText}>{p.status === 'VERIFIED' ? 'Verified' : 'Registered'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Map Mockup Mode */}
      {viewMode === 'map' && (
        <div className={styles.mapContainer}>
          <div className={styles.mapPlaceholder}>
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <h3>Lagos State Real Estate Asset Mapper</h3>
            <p>Displaying GPS coordinates of {filtered.length} matching properties on Nigeria registry maps.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuyerBrowseProperties;
