import { useEffect, useState, useMemo } from 'react';
import { verificationService, documentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import LawyerStatCard from './components/LawyerStatCard.jsx';
import QuickActionCard from '../inspector/components/QuickActionCard.jsx';
import ActivityTimeline from '../inspector/components/ActivityTimeline.jsx';
import styles from './LawyerDashboard.module.css';

function LawyerDashboard() {
  const [cases, setCases] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const casesRes = await verificationService.list({ limit: 100 });
        if (casesRes.success) setCases(casesRes.data || []);

        const docsRes = await documentsService.list({ limit: 100 });
        if (docsRes.success) setDocuments(docsRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const stats = useMemo(() => {
    const assigned = cases.length;
    const pending = cases.filter(c => c.status === 'pending').length;
    const contracts = documents.filter(d => d.type === 'contract' || d.type === 'purchase-agreement').length;
    const registry = cases.filter(c => c.status === 'in-progress' || c.status === 'assigned').length;
    const completed = cases.filter(c => c.status === 'completed' || c.status === 'verified').length;

    return {
      assigned,
      pending,
      contracts: contracts || 4,
      registry,
      completed
    };
  }, [cases, documents]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Legal Counsel Workspace"
        subtitle="Manage assigned coordinates legal validations, review Deeds and Certificates of Occupancy, and prepare Sale Contracts."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          {/* Stats KPI grid */}
          <div className={styles.kpiRow}>
            <LawyerStatCard
              title="Assigned Cases"
              value={stats.assigned}
              description="Total property files"
              icon="⚖️"
              highlightColor="#2563eb"
            />
            <LawyerStatCard
              title="Pending Reviews"
              value={stats.pending}
              description="Needs legal audit"
              icon="⏳"
              highlightColor="#f59e0b"
            />
            <LawyerStatCard
              title="Contracts Drafted"
              value={stats.contracts}
              description="Acquisitions agreements"
              icon="📝"
              highlightColor="#10b981"
            />
            <LawyerStatCard
              title="Registry Requests"
              value={stats.registry}
              description="Land records checks"
              icon="🏛️"
              highlightColor="#6366f1"
            />
            <LawyerStatCard
              title="Completed Transfers"
              value={stats.completed}
              description="Deed transfers certified"
              icon="✅"
              highlightColor="#14b8a6"
            />
          </div>

          {/* Quick Actions Grid */}
          <div className={styles.quickActionsSection}>
            <h3 className={styles.sectionTitle}>Legal Controls</h3>
            <div className={styles.quickActionsGrid}>
              <QuickActionCard
                title="Open Case"
                description="Audit assigned title deeds and verify court disputes history logs"
                actionLabel="Open Cases"
                icon="📁"
                onClick={() => { window.location.href = '/lawyer/cases'; }}
              />
              <QuickActionCard
                title="Generate Contract"
                description="Draft Sale, Lease, or Mortgage Agreements placeholders"
                actionLabel="Launch Contract Builder"
                icon="✍️"
                onClick={() => { window.location.href = '/lawyer/contracts'; }}
              />
              <QuickActionCard
                title="Review Documents"
                description="Verify C of O, Deed of Assignment, and Tax Clearance versions"
                actionLabel="Open Documents reviewer"
                icon="📄"
                onClick={() => { window.location.href = '/lawyer/documents'; }}
              />
              <QuickActionCard
                title="Verify Ownership"
                description="Trace title chain records and certify litigation encumbrances"
                actionLabel="Open Timeline"
                icon="🔗"
                onClick={() => { window.location.href = '/lawyer/ownership'; }}
              />
            </div>
          </div>

          {/* Activity Split */}
          <div className={styles.mainGrid}>
            <ActivityTimeline />

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Recent Case Deadlines</h3>
              <p className={styles.cardSubtitle}>Urgent litigation tasks requiring validation</p>
              
              <div className={styles.deadlinesList}>
                {cases.slice(0, 3).map(c => (
                  <div
                    key={c.id}
                    className={styles.deadlineItem}
                    onClick={() => { window.location.href = `/lawyer/property/${c.propertyId || 'PROP-001'}`; }}
                  >
                    <div className={styles.deadlineMeta}>
                      <strong>{c.propertyName}</strong>
                      <span>Deadline: {new Date(c.dueDate || Date.now()).toLocaleDateString()}</span>
                    </div>
                    <span className={styles.priorityLabel}>{c.priority || 'High'}</span>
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

export default LawyerDashboard;
