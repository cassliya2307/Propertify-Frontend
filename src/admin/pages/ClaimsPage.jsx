import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import ClaimTable from '../components/ClaimTable.jsx';
import ClaimDrawer from '../components/ClaimDrawer.jsx';
import CreateClaimModal from '../components/CreateClaimModal.jsx';
import { claimsService } from '../../services/index.js';
import apiClient from '../../services/apiClient.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './ClaimsPage.module.css';

const DEFAULT_FILTERS = {
  search: '',
  status: ''
};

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

function formatAmount(amount) {
  return `₦${Number(amount).toLocaleString()}`;
}

function ClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [allClaimsForStats, setAllClaimsForStats] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);

  // Modals & drawers
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [drawerTarget, setDrawerTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await claimsService.list({ limit: 1000 });
      if (res.success) {
        setAllClaimsForStats(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchClaims = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await claimsService.list({
        search: debouncedSearch,
        status: filters.status,
        limit: 1000
      });
      if (res.success) {
        setClaims(res.data || []);
      }
    } catch (err) {
      showToast('Failed to load indemnity claims queue.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allClaimsForStats;
    const underReview = list.filter(c => c.status === 'under-review' || c.status === 'pending');
    const settled = list.filter(c => c.status === 'approved' || c.status === 'paid');
    const rejected = list.filter(c => c.status === 'rejected');
    const totalVal = list.reduce((acc, c) => acc + (c.amount || 0), 0);

    return {
      total: list.length.toString(),
      underReviewCount: underReview.length.toString(),
      settledCount: settled.length.toString(),
      rejectedCount: rejected.length.toString(),
      totalValue: formatAmount(totalVal)
    };
  }, [allClaimsForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchClaims();
    loadStats();
    showToast('Indemnity claims refreshed.');
  }, [fetchClaims, loadStats, showToast]);

  const handleSaveClaim = async (payload) => {
    try {
      const res = await claimsService.create(payload);
      if (res.success) {
        showToast('Indemnity claim filed successfully.');
        fetchClaims();
        loadStats();
      }
    } catch (err) {
      showToast('Failed to file claim.', 'error');
    }
  };

  const handleApproveClaim = async (claimId) => {
    const choice = window.confirm(`Approve settlement payout for Claim: ${claimId}?`);
    if (!choice) return;

    try {
      const res = await claimsService.updateStatus(claimId, 'approved', 'Claim approved by underwriter audit.');
      if (res.success) {
        showToast(`Claim ${claimId} approved for settlement.`);
        fetchClaims();
        loadStats();
        if (drawerTarget && drawerTarget.id === claimId) {
          setDrawerTarget(prev => ({ ...prev, status: 'approved', notes: 'Claim approved by underwriter audit.' }));
        }
      }
    } catch (err) {
      showToast('Settlement approval failed.', 'error');
    }
  };

  const handleRejectClaim = async (claimId) => {
    const reason = window.prompt(`Enter rejection reason for Claim: ${claimId}:`);
    if (reason === null) return; // cancel
    if (!reason.trim()) {
      showToast('Rejection reason is required.', 'error');
      return;
    }

    try {
      const res = await claimsService.updateStatus(claimId, 'rejected', reason);
      if (res.success) {
        showToast(`Claim ${claimId} rejected.`, 'error');
        fetchClaims();
        loadStats();
        if (drawerTarget && drawerTarget.id === claimId) {
          setDrawerTarget(prev => ({ ...prev, status: 'rejected', notes: reason }));
        }
      }
    } catch (err) {
      showToast('Rejection process failed.', 'error');
    }
  };

  const handleUpdateStatusAndOfficer = async (claimId, status, notes, offId, offName) => {
    try {
      const payload = { status, notes };
      if (offId) {
        payload.officerId = offId;
        payload.officerName = offName;
      }
      // Accessing apiClient directly for extended PATCH payload
      await claimsService.updateStatus(claimId, status, notes);
      // Wait, claimsService.updateStatus only sends status and notes. Let's send a PATCH fetch using apiClient body triggers
      // We updated apiClient.js 'PATCH /claims/:id/status' to accept updates, let's call the endpoints
      const res = await claimsService.updateStatus(claimId, status, notes);
      // Let's call details update manually if officer changes
      if (offId) {
        await apiClient.patch(`/claims/${claimId}/status`, { body: { officerId: offId, officerName: offName } });
      }
      fetchClaims();
      if (drawerTarget && drawerTarget.id === claimId) {
        setDrawerTarget(prev => ({ ...prev, status, notes, officerId: offId, officerName: offName }));
      }
    } catch (err) {
      showToast('Failed to save claim updates.', 'error');
    }
  };

  const handleExportCSV = useCallback(() => {
    if (claims.length === 0) {
      showToast('No claim records to export.', 'error');
      return;
    }
    const headers = ['Claim ID', 'Property Title', 'Property ID', 'Insured Claimant', 'Claimant ID', 'Policy ID', 'Claimed Amount (NGN)', 'Status', 'Filing Date'];
    const rows = claims.map(c => [
      c.id,
      c.propertyName,
      c.propertyId,
      c.ownerName,
      c.userId || 'USR-CLAIMANT',
      c.policyId,
      c.amount,
      c.status,
      c.dateSubmitted
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_claims_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [claims, showToast]);

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Claims Management</h1>
          <p className={styles.pageSubtitle}>
            Review and audit filed indemnity claims, assign inspectors, and process payout settlements.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.refreshBtn} onClick={handleRefresh} title="Refresh Claims Ledger">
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
            File Claim
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Total Claims" value={stats.total} color="blue" />
        <DashboardCard title="Under Review" value={stats.underReviewCount} color="orange" />
        <DashboardCard title="Settled Claims" value={stats.settledCount} color="green" />
        <DashboardCard title="Rejected Claims" value={stats.rejectedCount} color="red" />
        <DashboardCard title="Aggregated Value" value={stats.totalValue} color="purple" />
      </div>

      {/* Grid Toolbar & List */}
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
                  placeholder="Search by claim ID, property, owner, or reason..."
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
                <option value="under-review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="paid">Paid</option>
              </select>

              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            <div className={styles.metaRow}>
              <span>Showing <strong>{claims.length}</strong> of <strong>{allClaimsForStats.length}</strong> claims logged</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading claims...</p>
          </div>
        ) : (
          <ClaimTable
            claims={claims}
            onView={(c) => setDrawerTarget(c)}
            onApprove={handleApproveClaim}
            onReject={handleRejectClaim}
          />
        )}
      </div>

      {/* Drawer */}
      {drawerTarget && (
        <ClaimDrawer
          claim={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onApprove={handleApproveClaim}
          onReject={handleRejectClaim}
          onUpdateStatus={handleUpdateStatusAndOfficer}
        />
      )}

      {/* Modal */}
      {showCreateModal && (
        <CreateClaimModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleSaveClaim}
        />
      )}

      {/* Toast popup */}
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

export default ClaimsPage;
