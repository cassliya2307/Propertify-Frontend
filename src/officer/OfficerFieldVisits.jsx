import { useEffect, useState, useMemo } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import MapPreviewCard from './components/MapPreviewCard.jsx';
import styles from './OfficerFieldVisits.module.css';

function OfficerFieldVisits() {
  const [visits, setVisits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');

  useEffect(() => {
    async function loadVisits() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          // Add dummy schedules and GPS coordinates for mock presentation
          const mapped = (res.data || []).map((v, i) => {
            const gpsCoords = [
              '6.4281° N, 3.4219° E',
              '6.4312° N, 3.4501° E',
              '6.5244° N, 3.3792° E',
            ];
            const scheduleTime = [
              '09:30 AM',
              '11:45 AM',
              '02:15 PM',
            ];
            return {
              ...v,
              address: v.address || 'Admiralty Way, Lekki Phase 1, Lagos',
              gps: gpsCoords[i % gpsCoords.length],
              time: scheduleTime[i % scheduleTime.length],
              visitStatus: i === 0 ? 'today' : i % 2 === 0 ? 'completed' : 'upcoming'
            };
          });
          setVisits(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadVisits();
  }, []);

  const filteredVisits = useMemo(() => {
    return visits.filter(v => v.visitStatus === activeTab);
  }, [visits, activeTab]);

  const handleReschedule = (id) => {
    const timeVal = prompt('Enter new schedule time (e.g. 10:30 AM):');
    if (!timeVal) return;
    setVisits(prev =>
      prev.map(v => (v.id === id ? { ...v, time: timeVal } : v))
    );
    alert('Inspection schedule updated.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Field Visits Workspace"
        subtitle="Schedule and track coordinate inspection routes, log peg coordinates, and review coordinates matches."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={3} />
      ) : (
        <div className={styles.content}>
          {/* Navigation Tabs */}
          <div className={styles.tabsRow}>
            {['today', 'upcoming', 'completed'].map(tab => (
              <button
                key={tab}
                className={`${styles.tabBtn} ${activeTab === tab ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)} Visits
              </button>
            ))}
          </div>

          {filteredVisits.length === 0 ? (
            <PortalEmptyState
              title={`No ${activeTab} visits`}
              description={`There are currently no scheduled coordinate audits under the "${activeTab}" visit category.`}
            />
          ) : (
            <div className={styles.grid}>
              {filteredVisits.map(visit => (
                <MapPreviewCard
                  key={visit.id}
                  visit={visit}
                  onReschedule={handleReschedule}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default OfficerFieldVisits;
