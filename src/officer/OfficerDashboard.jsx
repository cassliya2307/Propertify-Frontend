import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import OfficerStatCard from './components/OfficerStatCard.jsx';
import QuickActionCard from '../seller/components/QuickActionCard.jsx';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import styles from './OfficerDashboard.module.css';

function OfficerDashboard() {
  const { user } = useAuth();
  const [verifications, setVerifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) setVerifications(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const stats = useMemo(() => {
    const assigned = verifications.filter(v => v.status === 'assigned' || v.status === 'in-progress').length;
    const pending = verifications.filter(v => v.status === 'pending' || v.status === 'in-review').length;
    const completed = verifications.filter(v => v.status === 'completed' || v.status === 'verified').length;
    const urgent = verifications.filter(v => v.priority?.toLowerCase() === 'urgent' || v.priority?.toLowerCase() === 'high').length;

    return {
      assigned,
      pending,
      completed,
      urgent
    };
  }, [verifications]);

  const officerName = useMemo(() => {
    if (!user?.name) return 'Officer';
    return user.name;
  }, [user]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title={`Good Morning, Officer ${officerName}`}
        subtitle="PROPERTYIFY internal verification dashboard. Review GPS coordinate pegs, boundary matches, and transfer deeds."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Stats metrics row */}
          <div className={styles.kpiRow}>
            <OfficerStatCard
              title="Today's Assigned Inspections"
              value={stats.assigned}
              description="Coordinate peg checks"
              icon="📁"
              highlightColor="#2563eb"
            />
            <OfficerStatCard
              title="Pending Verifications"
              value={stats.pending}
              description="Awaiting documentation review"
              icon="⏳"
              highlightColor="#f59e0b"
            />
            <OfficerStatCard
              title="Completed Today"
              value={stats.completed}
              description="Closed coordinates audits"
              icon="✅"
              highlightColor="#10b981"
            />
            <OfficerStatCard
              title="Average Verification Time"
              value="4.2 days"
              description="Audit SLA benchmark"
              icon="⏱️"
              highlightColor="#14b8a6"
            />
          </div>

          {/* Quick Actions Panel */}
          <div className={styles.quickActionsSection}>
            <h3 className={styles.sectionTitle}>Operations Controls</h3>
            <div className={styles.quickActionsGrid}>
              <QuickActionCard
                title="Start Inspection"
                description="Conduct GPS peg checking and submit physical boundary matches"
                actionLabel="Open Workspace"
                icon="🔍"
                onClick={() => { window.location.href = '/officer/inspection/PROP-001'; }}
              />
              <QuickActionCard
                title="Continue Verification"
                description="Return to assigned queue and audit active case files"
                actionLabel="Open Board"
                icon="📊"
                onClick={() => { window.location.href = '/officer/verifications'; }}
              />
              <QuickActionCard
                title="Generate Report"
                description="Compile boundary and risk reports for registry officers"
                actionLabel="Generate PDF"
                icon="📄"
                onClick={() => { window.location.href = '/officer/reports'; }}
              />
              <QuickActionCard
                title="Open Map"
                description="Launch GIS satellite boundary shape map visualizer"
                actionLabel="Open GIS"
                icon="🗺️"
                onClick={() => { window.location.href = '/officer/map'; }}
              />
            </div>
          </div>

          {/* Split lists: Recent Activity & Urgent cases */}
          <div className={styles.mainGrid}>
            <ActivityTimeline />

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Urgent Filings Queue</h3>
              <p className={styles.cardSubtitle}>Audit files requiring coordinates pegs checkups</p>

              <div className={styles.urgentList}>
                {verifications.filter(v => v.priority?.toLowerCase() === 'high' || v.priority?.toLowerCase() === 'urgent').slice(0, 3).map(v => (
                  <div key={v.id} className={styles.urgentItem} onClick={() => { window.location.href = '/officer/verifications'; }}>
                    <div className={styles.urgentMeta}>
                      <strong>{v.propertyName}</strong>
                      <span>ID: #{v.propertyId} • Status: {v.status}</span>
                    </div>
                    <span className={styles.urgentBadge}>{v.priority || 'Urgent'}</span>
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

export default OfficerDashboard;
