import { useEffect, useState } from 'react';
import { insuranceService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import styles from './SellerInsurance.module.css';

function SellerInsurance() {
  const [policies, setPolicies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPolicies() {
      setIsLoading(true);
      try {
        const res = await insuranceService.list({ limit: 100 });
        if (res.success) setPolicies(res.data?.content || res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPolicies();
  }, []);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Insurance & Indemnity Policies"
        subtitle="Manage active insurance covers linked to your properties list."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={2} />
      ) : policies.length === 0 ? (
        <PortalEmptyState
          title="No active insurance policies"
          description="Manage active insurance covers linked to your properties list."
          actionLabel="My Properties"
          onAction={() => window.location.href = '/seller/properties'}
        />
      ) : (
        <div className={styles.grid}>
          {policies.map(p => (
            <div key={p.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.title}>{p.provider}</h3>
                  <span className={styles.polId}>ID: {p.id}</span>
                </div>
                <span className={styles.activeLabel}>Active Cover</span>
              </div>
              
              <div className={styles.body}>
                <div className={styles.row}>
                  <label>Coverage Limit</label>
                  <strong>₦{Number(p.coverageAmount).toLocaleString()}</strong>
                </div>
                <div className={styles.row}>
                  <label>Annual Premium</label>
                  <span>₦{Number(p.premiumAmount).toLocaleString()}</span>
                </div>
                <div className={styles.row}>
                  <label>Expiration Target</label>
                  <span>{new Date(p.endDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SellerInsurance;
