import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import InspectionCard from './components/InspectionCard.jsx';
import styles from './InspectorTodayInspections.module.css';

function InspectorTodayInspections() {
  const [inspections, setInspections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadInspections() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success && res.data) {
          // Fallback fields for today's visits list
          const mapped = res.data.map((item, idx) => ({
            ...item,
            priority: item.priority || (idx % 2 === 0 ? 'High' : 'Medium'),
            distance: `${(1.2 + idx * 0.8).toFixed(1)} km`,
            time: item.time || '10:00 AM'
          }));
          setInspections(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadInspections();
  }, []);

  const handleStartInspection = (id) => {
    window.location.href = `/inspector/checklist/${id}`;
  };

  const handleNavigate = (id) => {
    alert(`Opening routing directions to site coordinates for case: #${id}`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Today's Field Inspections"
        subtitle="Manage assigned site visits, check coordinates peg distances, and verify boundary maps."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : inspections.length === 0 ? (
        <PortalEmptyState
          title="No inspections scheduled today"
          description="There are currently no assigned property locations awaiting your field visit today."
        />
      ) : (
        <div className={styles.grid}>
          {inspections.map(ins => (
            <InspectionCard
              key={ins.id}
              inspection={ins}
              onStart={handleStartInspection}
              onNavigate={handleNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default InspectorTodayInspections;
