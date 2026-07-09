import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import KanbanBoard from './components/KanbanBoard.jsx';
import styles from './OfficerQueue.module.css';

function OfficerQueue() {
  const [verifications, setVerifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadQueue() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          // Fallbacks for missing mock priorities
          const mapped = (res.data || []).map((v, i) => ({
            ...v,
            priority: v.priority || (i % 3 === 0 ? 'Urgent' : i % 2 === 0 ? 'High' : 'Medium')
          }));
          setVerifications(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadQueue();
  }, []);

  const handleCaseClick = (id) => {
    alert(`Opening detailed audit checklist for Case Reference: #${id}`);
    window.location.href = `/officer/cases?id=${id}`;
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Verification Queue Board"
        subtitle="Manage coordinate inspection queues and assign filing stages in a Kanban layout."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          <KanbanBoard cases={verifications} onCaseClick={handleCaseClick} />
        </div>
      )}
    </div>
  );
}

export default OfficerQueue;
