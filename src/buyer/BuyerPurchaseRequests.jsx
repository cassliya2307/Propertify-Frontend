import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import PurchaseTimeline from './components/PurchaseTimeline.jsx';
import styles from './BuyerPurchaseRequests.module.css';

const mapStatusToStage = (status) => {
  const s = status?.toLowerCase() || '';
  if (s === 'completed' || s === 'verified') return 'Completed';
  if (s === 'approved') return 'Registry Transfer';
  if (s === 'in-progress' || s === 'assigned' || s === 'in-review') return 'Legal Review';
  return 'Verification'; // default
};

function BuyerPurchaseRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRequests() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          setRequests(res.data || []);
          if (res.data?.length > 0) {
            setSelectedRequest(res.data[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadRequests();
  }, []);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Purchase & Verification Requests"
        subtitle="Monitor verification updates and track acquisition timeline progress."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : requests.length === 0 ? (
        <PortalEmptyState
          title="No purchase or verification requests"
          description="Monitor verification updates and track acquisition timeline progress."
          actionLabel="Browse Properties"
          onAction={() => window.location.href = '/buyer/properties'}
        />
      ) : (
        <div className={styles.splitLayout}>
          {/* Requests Queue */}
          <div className={styles.queueCard}>
            <h3 className={styles.cardTitle}>Requests Queue</h3>
            <div className={styles.list}>
              {requests.map(r => (
                <button
                  key={r.id}
                  className={`${styles.listItem} ${selectedRequest?.id === r.id ? styles.itemActive : ''}`}
                  onClick={() => setSelectedRequest(r)}
                >
                  <div className={styles.itemHeader}>
                    <strong>{r.propertyName}</strong>
                    <span className={styles.timeLabel}>{new Date(r.dateSubmitted || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.itemBody}>
                    <span>ID: #{r.propertyId}</span>
                    <span className={`${styles.badge} ${styles[`badge_${r.status}`]}`}>{r.status}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Details / Timeline track */}
          <div className={styles.detailCard}>
            {selectedRequest ? (
              <>
                <h3 className={styles.detailTitle}>{selectedRequest.propertyName}</h3>
                <span className={styles.detailSub}>File Reference: {selectedRequest.id}</span>
                <div style={{ marginTop: '20px' }}>
                  <PurchaseTimeline currentStage={mapStatusToStage(selectedRequest.status)} />
                </div>
              </>
            ) : (
              <p className={styles.selectPrompt}>Select a request to view tracking timeline.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BuyerPurchaseRequests;
