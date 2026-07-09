import { useEffect, useState } from 'react';
import { insuranceService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import InsuranceCard from './components/InsuranceCard.jsx';
import styles from './BuyerInsurance.module.css';

function BuyerInsurance() {
  const [policies, setPolicies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadPolicies = async () => {
    setIsLoading(true);
    try {
      const res = await insuranceService.list({ limit: 100 });
      if (res.success) setPolicies(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handleRenew = async (policyId) => {
    try {
      const res = await insuranceService.renew(policyId);
      if (res.success) {
        alert('Insurance policy renewed successfully!');
        loadPolicies();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to renew policy.');
    }
  };

  const handleDownload = (policyId) => {
    alert(`Downloading Insurance cover certificate for policy ${policyId}...`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Insurance Policy Coverages"
        subtitle="Track indemnities, underwriter terms, or coverage validity dates for your assets."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={2} />
      ) : policies.length === 0 ? (
        <PortalEmptyState
          title="No active insurance policies"
          description="Track indemnities, underwriter terms, or coverage validity dates for your assets."
          actionLabel="View Properties"
          onAction={() => window.location.href = '/buyer/properties'}
        />
      ) : (
        <div className={styles.grid}>
          {policies.map(p => (
            <InsuranceCard
              key={p.id}
              policy={p}
              onRenew={handleRenew}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyerInsurance;
