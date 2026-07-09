import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import VerificationCard from './components/VerificationCard.jsx';
import styles from './BuyerVerificationStatus.module.css';

function BuyerVerificationStatus() {
  const [verifications, setVerifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadVerifications() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          // Add default progress if not present on mock verifications
          const mapped = (res.data || []).map((v, i) => ({
            ...v,
            progress: v.progress || (v.status === 'verified' || v.status === 'completed' ? 100 : 35 + (i * 12) % 55)
          }));
          setVerifications(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadVerifications();
  }, []);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Verification Filings Status"
        subtitle="Manage and track coordinate checks and ownership authenticity audit files."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : verifications.length === 0 ? (
        <PortalEmptyState
          title="No verification records"
          description="Manage and track verification files submitted under your buyer account."
          actionLabel="Browse Properties"
          onAction={() => window.location.href = '/buyer/properties'}
        />
      ) : (
        <div className={styles.grid}>
          {verifications.map(v => (
            <VerificationCard key={v.id} verification={v} />
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyerVerificationStatus;
