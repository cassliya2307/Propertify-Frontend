import { useEffect, useState } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import ScheduleCalendar from './components/ScheduleCalendar.jsx';
import styles from './InspectorSchedule.module.css';

function InspectorSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadSchedules() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success && res.data) {
          // Map to mock calendar dates inside July 2026 for grid alignment
          const mapped = res.data.map((item, idx) => {
            const day = 4 + (idx * 5) % 25;
            const visitStatuses = ['upcoming', 'completed', 'missed', 'cancelled'];
            return {
              ...item,
              date: `2026-07-${day < 10 ? '0' + day : day}`,
              visitStatus: visitStatuses[idx % visitStatuses.length]
            };
          });
          setSchedules(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadSchedules();
  }, []);

  const handleSelectSchedule = (id) => {
    window.location.href = `/inspector/property/${id}`;
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Inspection Schedule"
        subtitle="Filter upcoming appointments, check visit states (Upcoming, Completed, Missed, Cancelled), and search locations."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          <ScheduleCalendar schedules={schedules} onSelect={handleSelectSchedule} />
        </div>
      )}
    </div>
  );
}

export default InspectorSchedule;
