import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import InspectorStatCard from './components/InspectorStatCard.jsx';
import QuickActionCard from './components/QuickActionCard.jsx';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import styles from './InspectorDashboard.module.css';

function InspectorDashboard() {
  const { user } = useAuth();
  const [inspections, setInspections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadInspections() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) setInspections(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadInspections();
  }, []);

  const stats = useMemo(() => {
    const today = inspections.filter(i => i.status === 'assigned' || i.status === 'in-progress').length;
    const completed = inspections.filter(i => i.status === 'completed' || i.status === 'verified').length;
    const pending = inspections.filter(i => i.status === 'pending').length;

    return {
      today,
      completed,
      pending,
      avgTime: '3.6 Hours',
      successRate: '98.5%'
    };
  }, [inspections]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title={`Welcome Back, Inspector ${user?.name ? user.name.split(' ')[0] : ''}`}
        subtitle="Access scheduled property site surveys, log coordinates bounds, and submit physical inspections report packets."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Stats metrics row */}
          <div className={styles.kpiRow}>
            <InspectorStatCard
              title="Today's Inspections"
              value={stats.today}
              description="Coordinate peg checks"
              icon="📁"
              highlightColor="#2563eb"
            />
            <InspectorStatCard
              title="Completed Inspections"
              value={stats.completed}
              description="Closed field audits"
              icon="✅"
              highlightColor="#10b981"
            />
            <InspectorStatCard
              title="Pending Inspections"
              value={stats.pending}
              description="Queue files awaiting visit"
              icon="⏳"
              highlightColor="#f59e0b"
            />
            <InspectorStatCard
              title="Avg Completion Time"
              value={stats.avgTime}
              description="Field inspection SLA duration"
              icon="⏱️"
              highlightColor="#14b8a6"
            />
            <InspectorStatCard
              title="Success Rate"
              value={stats.successRate}
              description="GPS boundary pegs matches"
              icon="📈"
              highlightColor="#6366f1"
            />
          </div>

          {/* Quick Actions Section */}
          <div className={styles.quickActionsSection}>
            <h3 className={styles.sectionTitle}>Operations Controls</h3>
            <div className={styles.quickActionsGrid}>
              <QuickActionCard
                title="Start Inspection"
                description="Conduct GPS peg checking and submit physical boundary matches"
                actionLabel="Open Workspace"
                icon="🔍"
                onClick={() => { window.location.href = '/inspector/property/PROP-001'; }}
              />
              <QuickActionCard
                title="Open GPS"
                description="Launch GPS boundary coordinates confirm map locator"
                actionLabel="Open Map"
                icon="🗺️"
                onClick={() => { window.location.href = '/inspector/gps'; }}
              />
              <QuickActionCard
                title="Upload Photos"
                description="Upload environment front, back, and street visuals"
                actionLabel="Open Camera"
                icon="📸"
                onClick={() => { window.location.href = '/inspector/photos'; }}
              />
              <QuickActionCard
                title="Generate Report"
                description="Compile field inspection report for verification officers"
                actionLabel="Open Reports"
                icon="📄"
                onClick={() => { window.location.href = '/inspector/reports'; }}
              />
            </div>
          </div>

          {/* Split lists: Recent Activity & Upcoming Appointments */}
          <div className={styles.mainGrid}>
            <ActivityTimeline />

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Upcoming Inspections</h3>
              <p className={styles.cardSubtitle}>Field appointments needing site visits</p>
              
              <div className={styles.appointmentsList}>
                {inspections.filter(i => i.status === 'assigned' || i.status === 'pending').slice(0, 3).map(i => (
                  <div
                    key={i.id}
                    className={styles.appointmentItem}
                    onClick={() => { window.location.href = `/inspector/property/${i.propertyId || 'PROP-001'}`; }}
                  >
                    <div className={styles.appointmentMeta}>
                      <strong>{i.propertyName}</strong>
                      <span>Scheduled: {i.time || '11:00 AM'} • Status: {i.status}</span>
                    </div>
                    <span className={styles.priorityBadge}>{i.priority || 'Medium'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InspectorDashboard;
