import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import PolicyTable from '../components/PolicyTable.jsx';
import PolicyDrawer from '../components/PolicyDrawer.jsx';
import CreatePolicyModal from '../components/CreatePolicyModal.jsx';
import { insuranceService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './InsurancePage.module.css';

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

function InsurancePage() {
  const [policies, setPolicies] = useState([]);
  const [allPoliciesForStats, setAllPoliciesForStats] = useState([]);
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
      const res = await insuranceService.list({ limit: 1000 });
      if (res.success) {
        setAllPoliciesForStats(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchPolicies = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await insuranceService.list({
        search: debouncedSearch,
        status: filters.status,
        limit: 1000
      });
      if (res.success) {
        setPolicies(res.data || []);
      }
    } catch (err) {
      showToast('Failed to load insurance coverage ledger.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allPoliciesForStats;
    const active = list.filter(p => p.status === 'active');
    const expired = list.filter(p => p.status === 'expired');
    const claimHold = list.filter(p => p.status === 'claims-hold' || p.status === 'claims');
    const totalCov = list.reduce((acc, p) => acc + (p.coverageAmount || 0), 0);

    return {
      total: list.length.toString(),
      activeCount: active.length.toString(),
      expiredCount: expired.length.toString(),
      claimsHoldCount: claimHold.length.toString(),
      totalCoverage: formatAmount(totalCov)
    };
  }, [allPoliciesForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchPolicies();
    loadStats();
    showToast('Insurance policy records refreshed.');
  }, [fetchPolicies, loadStats, showToast]);

  const handleSavePolicy = async (payload) => {
    try {
      const res = await insuranceService.create(payload);
      if (res.success) {
        showToast('Insurance policy binder issued successfully.');
        fetchPolicies();
        loadStats();
      }
    } catch (err) {
      showToast('Failed to issue insurance coverage.', 'error');
    }
  };

  const handleRenewPolicy = async (policyItem) => {
    const choice = window.confirm(`Renew Insurance Policy: ${policyItem.id} for another year coverage duration?`);
    if (!choice) return;

    try {
      const res = await insuranceService.renew(policyItem.id);
      if (res.success) {
        showToast(`Policy ${policyItem.id} renewed successfully.`);
        fetchPolicies();
        loadStats();
        if (drawerTarget && drawerTarget.id === policyItem.id) {
          setDrawerTarget(res.data);
        }
      }
    } catch (err) {
      showToast('Renewal process failed.', 'error');
    }
  };

  const handleCancelPolicy = async (policyItem) => {
    const choice = window.confirm(`Cancel policy cover ${policyItem.id}? This updates status to expired.`);
    if (!choice) return;

    try {
      const res = await insuranceService.updateStatus(policyItem.id, { status: 'expired' });
      if (res.success) {
        showToast(`Policy ${policyItem.id} cover canceled. Status: expired.`, 'error');
        fetchPolicies();
        loadStats();
        if (drawerTarget && drawerTarget.id === policyItem.id) {
          setDrawerTarget(prev => ({ ...prev, status: 'expired' }));
        }
      }
    } catch (err) {
      showToast('Failed to cancel policy cover.', 'error');
    }
  };

  const handleExportCSV = useCallback(() => {
    if (policies.length === 0) {
      showToast('No policy records to export.', 'error');
      return;
    }
    const headers = ['Policy ID', 'Property Title', 'Property ID', 'Insured Owner', 'Insured ID', 'Provider', 'Coverage Limit (NGN)', 'Premium (NGN)', 'Start Date', 'End Date', 'Status'];
    const rows = policies.map(p => [
      p.id,
      p.propertyName,
      p.propertyId,
      p.ownerName,
      p.userId || 'USR-OWNER',
      p.provider,
      p.coverageAmount,
      p.premiumAmount,
      p.startDate,
      p.endDate,
      p.status
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_insurance_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [policies, showToast]);

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Insurance Policies</h1>
          <p className={styles.pageSubtitle}>
            Manage and bind property indemnity coverages, monitor active claims, or verify billing and risk indicators.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.refreshBtn} onClick={handleRefresh} title="Refresh Ledger">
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
            Issue Policy
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Total Policies" value={stats.total} color="blue" />
        <DashboardCard title="Active Policies" value={stats.activeCount} color="green" />
        <DashboardCard title="Expired Policies" value={stats.expiredCount} color="red" />
        <DashboardCard title="Claims Hold" value={stats.claimsHoldCount} color="orange" />
        <DashboardCard title="Aggregated Coverage" value={stats.totalCoverage} color="purple" />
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
                  placeholder="Search by policy ID, property, owner, or provider..."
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
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="claims-hold">Claims Hold</option>
                <option value="pending">Pending</option>
              </select>

              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            <div className={styles.metaRow}>
              <span>Showing <strong>{policies.length}</strong> of <strong>{allPoliciesForStats.length}</strong> policy records</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading policies...</p>
          </div>
        ) : (
          <PolicyTable
            policies={policies}
            onView={(p) => setDrawerTarget(p)}
            onRenew={handleRenewPolicy}
            onCancel={handleCancelPolicy}
          />
        )}
      </div>

      {/* Drawer */}
      {drawerTarget && (
        <PolicyDrawer
          policy={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onRenew={handleRenewPolicy}
          onCancel={handleCancelPolicy}
        />
      )}

      {/* Modal */}
      {showCreateModal && (
        <CreatePolicyModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleSavePolicy}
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

export default InsurancePage;
