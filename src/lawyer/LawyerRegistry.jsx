import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import RegistryStatusCard from './components/RegistryStatusCard.jsx';
import styles from './LawyerRegistry.module.css';

function LawyerRegistry() {
  const [registryRequests, setRegistryRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success && res.data) {
          const statuses = ['Submitted', 'Pending', 'Approved', 'Rejected', 'Returned'];
          const mapped = res.data.map((item, idx) => ({
            ...item,
            status: statuses[idx % statuses.length],
            progress: 20 + (idx * 25) % 80,
            expectedDate: '2026-07-28'
          }));
          setRegistryRequests(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Registry Requests tracker"
        subtitle="Monitor land title registry submissions, check sync completion, and review return details."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.grid}>
          {registryRequests.map(item => (
            <RegistryStatusCard
              key={item.id}
              registryItem={item}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default LawyerRegistry;
