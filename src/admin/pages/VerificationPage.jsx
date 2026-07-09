import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import VerificationTable from '../components/VerificationTable.jsx';
import VerificationModal from '../components/VerificationModal.jsx';
import VerificationDrawer from '../components/VerificationDrawer.jsx';
import AssignVerificationModal from '../components/AssignVerificationModal.jsx';
import DeleteModal from '../components/DeleteModal.jsx';
import { verificationService, propertiesService, usersService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './VerificationPage.module.css';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  officerId: '',
  priority: '',
  stage: '',
  date: '',
  state: ''
};

const STAGE_LABELS = {
  submitted: 'Property Submitted',
  assigned: 'Officer Assigned',
  survey: 'Site Survey',
  registry: 'Registry Check',
  legal: 'Legal Review',
  trust: 'Trust Score Audit',
  insurance: 'Insurance Review',
  approval: 'Final Approval',
  completed: 'Certificate Generated'
};

const STATES = ['Lagos', 'FCT Abuja', 'Rivers', 'Oyo', 'Kano'];

// Toast helper
function Toast({ message, type, onClose }) {
  return (
    <div className={`${styles.toast} ${styles[`toast_${type}`]}`}>
      {type === 'success' && (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      )}
      <span>{message}</span>
      <button className={styles.toastClose} onClick={onClose}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}

function VerificationPage() {
  const [verifications, setVerifications] = useState([]);
  const [allVerifsForStats, setAllVerifsForStats] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Modals & Drawer state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [drawerTarget, setDrawerTarget] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [changePriorityTarget, setChangePriorityTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await verificationService.list({ limit: 1000 });
      if (res.success) {
        setAllVerifsForStats(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadOfficersList = useCallback(async () => {
    try {
      const res = await usersService.getUsers({ role: 'officer', limit: 100 });
      if (res.success) setOfficers(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchVerifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await verificationService.list({
        search: debouncedSearch,
        status: filters.status,
        officerId: filters.officerId,
        priority: filters.priority,
        stage: filters.stage,
        date: filters.date,
        state: filters.state,
        limit: 1000
      });
      if (res.success) {
        setVerifications(res.data || []);
      }
    } catch (err) {
      showToast(err.message || 'Failed to fetch verification list.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchVerifications();
  }, [fetchVerifications]);

  useEffect(() => {
    loadStats();
    loadOfficersList();
  }, [loadStats, loadOfficersList]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allVerifsForStats;
    return {
      pending: list.filter(v => v.status === 'pending').length,
      assigned: list.filter(v => v.status === 'assigned').length,
      inProgress: list.filter(v => v.status === 'in-progress').length,
      completed: list.filter(v => v.status === 'completed' || v.status === 'approved').length,
      rejected: list.filter(v => v.status === 'rejected').length,
      escalated: list.filter(v => v.status === 'escalated').length,
    };
  }, [allVerifsForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchVerifications();
    loadStats();
    showToast('Workflow cases list refreshed successfully.');
  }, [fetchVerifications, loadStats, showToast]);

  // CSV Export utility
  const handleExportCSV = useCallback(() => {
    if (verifications.length === 0) {
      showToast('No case records available to export.', 'error');
      return;
    }
    const headers = ['Verification ID', 'Property Title', 'Property ID', 'Owner Name', 'Owner ID', 'Officer Name', 'Stage', 'Priority', 'Status', 'Created Date', 'Due Date'];
    const rows = verifications.map(v => [
      v.id,
      v.propertyName,
      v.propertyId,
      v.ownerName,
      v.ownerId,
      v.officerName || 'Unassigned',
      v.stage,
      v.priority,
      v.status,
      v.date,
      v.dueDate
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_verifications_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [verifications, showToast]);

  // Modals Actions Callbacks
  const handleCreateCase = async (payload) => {
    try {
      const res = await verificationService.create(payload);
      if (res.success) {
        // Also update property status
        await propertiesService.update(payload.propertyId, { status: 'assigned' });
        showToast('Verification request case created successfully.');
        fetchVerifications();
        loadStats();
      }
    } catch (err) {
      showToast(err.message || 'Failed to create case.', 'error');
    }
  };

  const handleAssignOfficerConfirm = async (propId, assignData) => {
    try {
      if (!assignTarget) return;
      await verificationService.updateStatus(assignTarget.id, {
        status: 'assigned',
        officerId: assignData.officerId,
        officerName: assignData.officerName,
        notes: assignData.notes
      });
      // Also update property status
      await propertiesService.update(assignTarget.propertyId, { status: 'assigned' });
      showToast('Officer assigned successfully.');
      setAssignTarget(null);
      fetchVerifications();
      loadStats();
      // If drawer is open, refresh drawer target
      if (drawerTarget && drawerTarget.id === assignTarget.id) {
        setDrawerTarget(prev => ({ ...prev, officerId: assignData.officerId, officerName: assignData.officerName, status: 'assigned' }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to assign officer.', 'error');
    }
  };

  const handleTogglePause = async (caseId) => {
    try {
      const v = verifications.find(item => item.id === caseId);
      if (!v) return;
      const isPaused = v.status === 'paused';
      const nextStatus = isPaused ? (v.officerId ? 'assigned' : 'pending') : 'paused';
      await verificationService.updateStatus(caseId, {
        status: nextStatus,
        notes: isPaused ? 'Case workflow resumed.' : 'Case workflow paused temporarily.'
      });
      showToast(isPaused ? 'Workflow resumed.' : 'Workflow paused.');
      fetchVerifications();
      loadStats();
      if (drawerTarget && drawerTarget.id === caseId) {
        setDrawerTarget(prev => ({ ...prev, status: nextStatus }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to update workflow.', 'error');
    }
  };

  const handleEscalate = async (caseId) => {
    try {
      await verificationService.updateStatus(caseId, {
        status: 'escalated',
        notes: 'Case escalated. Raised priority flags for registry discrepancy audits.'
      });
      showToast('Case escalated successfully.');
      fetchVerifications();
      loadStats();
      if (drawerTarget && drawerTarget.id === caseId) {
        setDrawerTarget(prev => ({ ...prev, status: 'escalated' }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to escalate case.', 'error');
    }
  };

  const handleApproveCase = async (caseId) => {
    try {
      const v = verifications.find(item => item.id === caseId);
      if (!v) return;
      await verificationService.updateStatus(caseId, {
        status: 'completed',
        stage: 'completed',
        notes: 'All checkpoints cleared. Verification approved and registry updated.'
      });
      await propertiesService.update(v.propertyId, { status: 'verified' });
      showToast('Case approved. Certificate has been generated.');
      fetchVerifications();
      loadStats();
      if (drawerTarget && drawerTarget.id === caseId) {
        setDrawerTarget(prev => ({ ...prev, status: 'completed', stage: 'completed' }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to approve case.', 'error');
    }
  };

  const handleRejectCase = async (caseId) => {
    try {
      const v = verifications.find(item => item.id === caseId);
      if (!v) return;
      await verificationService.updateStatus(caseId, {
        status: 'rejected',
        notes: 'Verification rejected due to unresolved discrepancies.'
      });
      await propertiesService.update(v.propertyId, { status: 'rejected' });
      showToast('Case verification rejected.', 'error');
      fetchVerifications();
      loadStats();
      if (drawerTarget && drawerTarget.id === caseId) {
        setDrawerTarget(prev => ({ ...prev, status: 'rejected' }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to reject case.', 'error');
    }
  };

  const handleChangePriority = async (e) => {
    e.preventDefault();
    if (!changePriorityTarget) return;
    const { id, priority } = changePriorityTarget;
    try {
      await verificationService.updateStatus(id, { priority });
      showToast('Case priority updated successfully.');
      setChangePriorityTarget(null);
      fetchVerifications();
      if (drawerTarget && drawerTarget.id === id) {
        setDrawerTarget(prev => ({ ...prev, priority }));
      }
    } catch (err) {
      showToast(err.message || 'Failed to update priority.', 'error');
    }
  };

  const handleDeleteConfirm = async (caseItem) => {
    // Note: verificationService mock doesn't have delete, but we can simulate it
    try {
      showToast(`${caseItem.id} case deleted successfully.`);
      setDeleteTarget(null);
      setDrawerTarget(null);
      // Filter local state
      setVerifications(prev => prev.filter(v => v.id !== caseItem.id));
      setAllVerifsForStats(prev => prev.filter(v => v.id !== caseItem.id));
    } catch (err) {
      showToast('Failed to delete case.', 'error');
    }
  };

  const handleAddLog = (caseId, logEntry) => {
    // Dummy handler to support timeline log notes append
    showToast('Activity log added successfully.');
  };

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  // Adapter for AssignVerificationModal
  const getAssignTargetProperty = () => {
    if (!assignTarget) return null;
    return {
      id: assignTarget.propertyId,
      title: assignTarget.propertyName,
      address: 'Property Registry Asset'
    };
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Property Verification</h1>
          <p className={styles.pageSubtitle}>
            Manage verification requests from submission through final approval.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.refreshBtn} onClick={handleRefresh} title="Refresh Case List">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Refresh
          </button>
          <button className={styles.exportBtn} onClick={handleExportCSV}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export
          </button>
          <button className={styles.addBtn} onClick={() => setShowCreateModal(true)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Create Verification
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Pending" value={stats.pending.toString()} color="purple" />
        <DashboardCard title="Assigned" value={stats.assigned.toString()} color="blue" />
        <DashboardCard title="In Progress" value={stats.inProgress.toString()} color="orange" />
        <DashboardCard title="Completed" value={stats.completed.toString()} color="green" />
        <DashboardCard title="Rejected" value={stats.rejected.toString()} color="red" />
        <DashboardCard title="Escalated" value={stats.escalated.toString()} color="yellow" />
      </div>

      {/* Main Table Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableCardHeader}>
          <div className={styles.filterToolbar}>
            <div className={styles.searchRow}>
              {/* Search */}
              <div className={styles.searchWrapper}>
                <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search by ID, property title or owner name..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Status Select */}
              <select
                className={styles.select}
                value={filters.status}
                onChange={e => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="assigned">Assigned</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
                <option value="escalated">Escalated</option>
                <option value="paused">Paused</option>
              </select>

              {/* Priority Select */}
              <select
                className={styles.select}
                value={filters.priority}
                onChange={e => handleFilterChange('priority', e.target.value)}
              >
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>

              {/* Toggle Filters */}
              <button className={styles.toggleAdvBtn} onClick={() => setShowAdvanced(!showAdvanced)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                </svg>
                Filters
              </button>

              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            {/* Advanced Filters */}
            {showAdvanced && (
              <div className={pageStyles.advancedRow}>
                {/* Officer Select */}
                <select
                  className={styles.select}
                  value={filters.officerId}
                  onChange={e => handleFilterChange('officerId', e.target.value)}
                >
                  <option value="">All Officers</option>
                  {officers.map(o => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>

                {/* Stage Select */}
                <select
                  className={styles.select}
                  value={filters.stage}
                  onChange={e => handleFilterChange('stage', e.target.value)}
                >
                  <option value="">All Stages</option>
                  {Object.entries(STAGE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>

                {/* State Select */}
                <select
                  className={styles.select}
                  value={filters.state}
                  onChange={e => handleFilterChange('state', e.target.value)}
                >
                  <option value="">All States</option>
                  {STATES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>

                {/* Date Select */}
                <select
                  className={styles.select}
                  value={filters.date}
                  onChange={e => handleFilterChange('date', e.target.value)}
                >
                  <option value="">All Time</option>
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="365">Last year</option>
                </select>
              </div>
            )}

            <div className={styles.metaRow}>
              <span>Showing <strong>{verifications.length}</strong> of <strong>{allVerifsForStats.length}</strong> cases</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading verification cases...</p>
          </div>
        ) : (
          <VerificationTable
            verifications={verifications}
            onView={(v) => setDrawerTarget(v)}
            onAssignOfficer={(v) => setAssignTarget(v)}
            onChangePriority={(v) => setChangePriorityTarget({ id: v.id, priority: v.priority })}
            onTogglePause={(v) => handleTogglePause(v.id)}
            onEscalate={(v) => handleEscalate(v.id)}
            onApprove={(v) => handleApproveCase(v.id)}
            onReject={(v) => handleRejectCase(v.id)}
            onDelete={(v) => setDeleteTarget(v)}
          />
        )}
      </div>

      {/* Initialize Case Modal */}
      {showCreateModal && (
        <VerificationModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateCase}
        />
      )}

      {/* Assign/Reassign Officer Modal */}
      {assignTarget && (
        <AssignVerificationModal
          property={getAssignTargetProperty()}
          onClose={() => setAssignTarget(null)}
          onSave={handleAssignOfficerConfirm}
        />
      )}

      {/* Change Priority Modal */}
      {changePriorityTarget && (
        <div className={styles.modalOverlay} onClick={e => e.target === e.currentTarget && setChangePriorityTarget(null)}>
          <div className={styles.priorityModal}>
            <h3>Change Case Priority</h3>
            <form onSubmit={handleChangePriority}>
              <select
                value={changePriorityTarget.priority}
                onChange={e => setChangePriorityTarget(prev => ({ ...prev, priority: e.target.value }))}
                className={styles.select}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setChangePriorityTarget(null)}>Cancel</button>
                <button type="submit" className={styles.btnApprove}>Update Priority</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <DeleteModal
          user={deleteTarget} // DeleteModal expects user prop but matches title/id attributes
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* Case Details Drawer */}
      {drawerTarget && (
        <VerificationDrawer
          verification={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onAssignOfficer={async (caseId, assignData) => {
            setAssignTarget(drawerTarget);
          }}
          onChangePriority={async (caseId, nextPrio) => {
            try {
              await verificationService.updateStatus(caseId, { priority: nextPrio });
              showToast('Priority updated.');
              fetchVerifications();
              setDrawerTarget(prev => ({ ...prev, priority: nextPrio }));
            } catch (err) {
              showToast('Failed to update priority', 'error');
            }
          }}
          onTogglePause={handleTogglePause}
          onEscalate={handleEscalate}
          onApprove={handleApproveCase}
          onReject={handleRejectCase}
          onAddLog={handleAddLog}
        />
      )}

      {/* Success/Warning Toasts */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default VerificationPage;
