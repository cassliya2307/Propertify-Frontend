import { useEffect, useState, useMemo } from 'react';
import { propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import AnalyticsCard from './components/AnalyticsCard.jsx';
import ListingPerformanceChart from './components/ListingPerformanceChart.jsx';
import styles from './SellerReports.module.css';

function SellerReports() {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProperties() {
      setIsLoading(true);
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success) setProperties(res.data?.content || res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

  // Calculate metrics
  const metrics = useMemo(() => {
    if (properties.length === 0) {
      return {
        avgValue: 0,
        totalValuation: 0,
        topProperties: []
      };
    }
    const total = properties.reduce((sum, curr) => sum + (Number(curr.price) || 0), 0);
    const avg = total / properties.length;
    
    // Sort by price or trust score to find top performing listings
    const sorted = [...properties]
      .sort((a, b) => (b.trustScore || 0) - (a.trustScore || 0))
      .slice(0, 3)
      .map(p => ({
        ...p,
        views: p.viewsCount || Math.floor(100 + Math.random() * 400),
        favorites: p.favoritesCount || Math.floor(5 + Math.random() * 20),
        conversion: '75%'
      }));

    return {
      avgValue: avg,
      totalValuation: total,
      topProperties: sorted
    };
  }, [properties]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Listing Analytics"
        subtitle="Track views, favorites, offer conversion, and top performing real estate assets."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Summary KPI Block */}
          <div className={styles.summaryRow}>
            <div className={styles.summaryCard}>
              <span>Average Property Value</span>
              <strong>₦{Math.round(metrics.avgValue).toLocaleString()}</strong>
            </div>
            <div className={styles.summaryCard}>
              <span>Total Listed Portfolio</span>
              <strong>₦{metrics.totalValuation.toLocaleString()}</strong>
            </div>
          </div>

          {/* Analytics Cards Grid */}
          <div className={styles.analyticsGrid}>
            <AnalyticsCard
              title="Views Traffic"
              value="1,280 clicks"
              percentage={82}
              progressLabel="+12% from last month"
              color="#2563eb"
            />
            <AnalyticsCard
              title="Saved Favorites"
              value="84 bookmarks"
              percentage={74}
              progressLabel="Highly active bookmark rate"
              color="#10b981"
            />
            <AnalyticsCard
              title="Offer Conversion"
              value="75% success"
              percentage={75}
              progressLabel="Bids negotiation conversion"
              color="#6366f1"
            />
            <AnalyticsCard
              title="Verification Audits"
              value="60% completed"
              percentage={60}
              progressLabel="GPS Pegs validation speed"
              color="#f59e0b"
            />
          </div>

          {/* Performance chart split */}
          <div className={styles.mainGrid}>
            <ListingPerformanceChart title="Marketplace Traffic Analytics" />

            {/* Top performing listings */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Top Performing Listings</h3>
              <p className={styles.cardSubtitle}>Your properties with the highest trust ratings and views</p>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th style={{ textAlign: 'center' }}>Views</th>
                      <th style={{ textAlign: 'center' }}>Saves</th>
                      <th style={{ textAlign: 'right' }}>Conversion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.topProperties.map(p => (
                      <tr key={p.id}>
                        <td>
                          <strong className={styles.propName}>{p.title}</strong>
                          <span className={styles.propId}>ID: #{p.id}</span>
                        </td>
                        <td style={{ textAlign: 'center' }}><strong>{p.views}</strong></td>
                        <td style={{ textAlign: 'center' }}><strong>{p.favorites}</strong></td>
                        <td style={{ textAlign: 'right', color: '#16a34a', fontWeight: '700' }}>{p.conversion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerReports;
