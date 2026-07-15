import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import styles from './SellerVerificationRequests.module.css';

function SellerVerificationRequests() {
  const [verifications, setVerifications] = useState([]);
  const [selectedVer, setSelectedVer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadVerifications() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          setVerifications(res.data?.content || res.data || []);
          if (res.data?.length > 0) {
            setSelectedVer(res.data[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadVerifications();
  }, []);

  const getStageStatus = (currentStatus, stepIndex) => {
    const statusMap = {
      'pending': 1,
      'in-progress': 2,
      'in-review': 3,
      'approved': 4,
      'verified': 5,
      'completed': 5,
    };
    const activeLevel = statusMap[currentStatus?.toLowerCase()] || 1;
    if (activeLevel > stepIndex) return 'completed';
    if (activeLevel === stepIndex) return 'active';
    return 'upcoming';
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Verification Progress"
        subtitle="Monitor land peg inspections, legal deeds checks, and registry confirmations."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : verifications.length === 0 ? (
        <PortalEmptyState
          title="No verification records"
          description="Track active verification audits requested for your property assets."
          actionLabel="My Properties"
          onAction={() => window.location.href = '/seller/properties'}
        />
      ) : (
        <div className={styles.splitLayout}>
          {/* List Queue */}
          <div className={styles.queueCard}>
            <h3 className={styles.cardTitle}>Properties List</h3>
            <div className={styles.list}>
              {verifications.map(v => (
                <button
                  key={v.id}
                  className={`${styles.listItem} ${selectedVer?.id === v.id ? styles.itemActive : ''}`}
                  onClick={() => setSelectedVer(v)}
                >
                  <div className={styles.itemHeader}>
                    <strong>{v.propertyName}</strong>
                    <span className={styles.timeLabel}>{new Date(v.dateSubmitted || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.itemBody}>
                    <span>ID: #{v.propertyId}</span>
                    <span className={`${styles.badge} ${styles[`badge_${v.status}`]}`}>{v.status}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Details & Custom Audit Timeline */}
          <div className={styles.detailCard}>
            {selectedVer ? (
              <>
                <div className={styles.detailHeader}>
                  <h3 className={styles.detailTitle}>{selectedVer.propertyName}</h3>
                  <span className={styles.detailSub}>File Reference: {selectedVer.id}</span>
                </div>

                <div className={styles.metaGrid}>
                  <div className={styles.metaItem}>
                    <label>Assigned Officer</label>
                    <strong>{selectedVer.officerName || 'Unassigned'}</strong>
                  </div>
                  <div className={styles.metaItem}>
                    <label>Filing Date</label>
                    <strong>{new Date(selectedVer.dateSubmitted || Date.now()).toLocaleDateString()}</strong>
                  </div>
                  <div className={styles.metaItem}>
                    <label>Last Updated</label>
                    <strong>{new Date(selectedVer.lastUpdated || selectedVer.dateSubmitted || Date.now()).toLocaleDateString()}</strong>
                  </div>
                </div>

                {/* Audit Stepper Timeline */}
                <div className={styles.timeline}>
                  <div className={`${styles.timelineItem} ${styles[getStageStatus(selectedVer.status, 1)]}`}>
                    <div className={styles.timelineMarker}>
                      <div className={styles.timelineDot} />
                      <div className={styles.timelineLine} />
                    </div>
                    <div className={styles.timelineContent}>
                      <strong>Step 1: Coordinates Logged</strong>
                      <p>GPS boundary vectors registered into database checks.</p>
                    </div>
                  </div>

                  <div className={`${styles.timelineItem} ${styles[getStageStatus(selectedVer.status, 2)]}`}>
                    <div className={styles.timelineMarker}>
                      <div className={styles.timelineDot} />
                      <div className={styles.timelineLine} />
                    </div>
                    <div className={styles.timelineContent}>
                      <strong>Step 2: Physical Inspection scheduled</strong>
                      <p>Verification officer scheduled to perform a coordinates survey check.</p>
                    </div>
                  </div>

                  <div className={`${styles.timelineItem} ${styles[getStageStatus(selectedVer.status, 3)]}`}>
                    <div className={styles.timelineMarker}>
                      <div className={styles.timelineDot} />
                      <div className={styles.timelineLine} />
                    </div>
                    <div className={styles.timelineContent}>
                      <strong>Step 3: Legal review</strong>
                      <p>Lien queries, deed history reviews, and buyer search validation indices.</p>
                    </div>
                  </div>

                  <div className={`${styles.timelineItem} ${styles[getStageStatus(selectedVer.status, 4)]}`}>
                    <div className={styles.timelineMarker}>
                      <div className={styles.timelineDot} />
                      <div className={styles.timelineLine} />
                    </div>
                    <div className={styles.timelineContent}>
                      <strong>Step 4: Registry review</strong>
                      <p>State registry deed office certification checks.</p>
                    </div>
                  </div>

                  <div className={`${styles.timelineItem} ${styles[getStageStatus(selectedVer.status, 5)]}`}>
                    <div className={styles.timelineMarker}>
                      <div className={styles.timelineDot} />
                    </div>
                    <div className={styles.timelineContent}>
                      <strong>Step 5: Audit Completed</strong>
                      <p>Asset verified under PROPERTIFY trust metrics guarantees.</p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className={styles.selectPrompt}>Select a property from the list to track audit progress.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerVerificationRequests;
