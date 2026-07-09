import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import EscrowTable from '../components/EscrowTable.jsx';
import EscrowDrawer from '../components/EscrowDrawer.jsx';
import InitiateEscrowModal from '../components/InitiateEscrowModal.jsx';
import { paymentsService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './EscrowPage.module.css';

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

function EscrowPage() {
  const [escrows, setEscrows] = useState([]);
  const [allEscrowsForStats, setAllEscrowsForStats] = useState([]);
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
      const res = await paymentsService.listEscrows({ limit: 1000 });
      if (res.success) {
        setAllEscrowsForStats(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchEscrows = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await paymentsService.listEscrows({
        search: debouncedSearch,
        status: filters.status,
        limit: 1000
      });
      if (res.success) {
        setEscrows(res.data || []);
      }
    } catch (err) {
      showToast('Failed to load escrow accounts.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchEscrows();
  }, [fetchEscrows]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allEscrowsForStats;
    const held = list.filter(e => e.status === 'held').reduce((acc, e) => acc + e.amount, 0);
    const released = list.filter(e => e.status === 'released').reduce((acc, e) => acc + e.amount, 0);
    const disputed = list.filter(e => e.status === 'disputed').reduce((acc, e) => acc + e.amount, 0);

    return {
      heldTotal: `₦${held.toLocaleString()}`,
      releasedTotal: `₦${released.toLocaleString()}`,
      disputedTotal: `₦${disputed.toLocaleString()}`,
      count: list.length.toString()
    };
  }, [allEscrowsForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchEscrows();
    loadStats();
    showToast('Escrow ledger refreshed.');
  }, [fetchEscrows, loadStats, showToast]);

  const handleSaveEscrow = async (payload) => {
    try {
      const res = await paymentsService.create(payload);
      if (res.success) {
        showToast('Escrow deposit recorded successfully.');
        fetchEscrows();
        loadStats();
      }
    } catch (err) {
      showToast('Failed to initiate escrow deposit.', 'error');
    }
  };

  const handleReleaseEscrow = async (escrowItem) => {
    const choice = window.confirm(`Release held escrow funds of ₦${escrowItem.amount.toLocaleString()} to ${escrowItem.sellerName}?`);
    if (!choice) return;

    try {
      const res = await paymentsService.updateEscrowStatus(escrowItem.id, { status: 'released' });
      if (res.success) {
        showToast(`Escrow funds for vault ${escrowItem.id} released.`);
        // Simulate local status sync
        setEscrows(prev => prev.map(e => e.id === escrowItem.id ? { ...e, status: 'released' } : e));
        setAllEscrowsForStats(prev => prev.map(e => e.id === escrowItem.id ? { ...e, status: 'released' } : e));
        if (drawerTarget && drawerTarget.id === escrowItem.id) {
          setDrawerTarget(prev => ({ ...prev, status: 'released' }));
        }
      }
    } catch (err) {
      showToast('Escrow release failed.', 'error');
    }
  };

  const handleDisputeEscrow = async (escrowItem) => {
    const choice = window.confirm(`Flag escrow vault ${escrowItem.id} as disputed? This holds funds and suspends automatic release.`);
    if (!choice) return;

    try {
      const res = await paymentsService.updateEscrowStatus(escrowItem.id, { status: 'disputed' });
      if (res.success) {
        showToast(`Escrow vault ${escrowItem.id} flagged as disputed.`, 'error');
        // Simulate local status sync
        setEscrows(prev => prev.map(e => e.id === escrowItem.id ? { ...e, status: 'disputed' } : e));
        setAllEscrowsForStats(prev => prev.map(e => e.id === escrowItem.id ? { ...e, status: 'disputed' } : e));
        if (drawerTarget && drawerTarget.id === escrowItem.id) {
          setDrawerTarget(prev => ({ ...prev, status: 'disputed' }));
        }
      }
    } catch (err) {
      showToast('Dispute flagging failed.', 'error');
    }
  };

  const handleExportCSV = useCallback(() => {
    if (escrows.length === 0) {
      showToast('No escrow records to export.', 'error');
      return;
    }
    const headers = ['Escrow ID', 'Property Title', 'Property ID', 'Buyer Name', 'Seller Name', 'Amount Held (NGN)', 'Release Status', 'Conditions', 'Release Date'];
    const rows = escrows.map(e => [
      e.id,
      e.propertyName,
      e.propertyId,
      e.buyerName,
      e.sellerName,
      e.amount,
      e.status,
      e.conditions,
      e.releaseDate
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_escrows_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [escrows, showToast]);

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Escrow Vault Accounts</h1>
          <p className={styles.pageSubtitle}>
            Monitor and secure held purchase deposits, configure release triggers, or audit disputed accounts.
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
            Initiate Escrow
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Active Escrows Held" value={stats.heldTotal} color="blue" />
        <DashboardCard title="Released Escrows" value={stats.releasedTotal} color="green" />
        <DashboardCard title="Disputed Escrows" value={stats.disputedTotal} color="red" />
        <DashboardCard title="Accounts Count" value={stats.count} color="purple" />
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
                  placeholder="Search by escrow ID, property, buyer, or seller..."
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
                <option value="">All Release Statuses</option>
                <option value="held">Held</option>
                <option value="released">Released</option>
                <option value="disputed">Disputed</option>
              </select>

              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            <div className={styles.metaRow}>
              <span>Showing <strong>{escrows.length}</strong> of <strong>{allEscrowsForStats.length}</strong> active vaults</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading escrow accounts...</p>
          </div>
        ) : (
          <EscrowTable
            escrows={escrows}
            onView={(e) => setDrawerTarget(e)}
            onRelease={handleReleaseEscrow}
            onDispute={handleDisputeEscrow}
          />
        )}
      </div>

      {/* Drawer */}
      {drawerTarget && (
        <EscrowDrawer
          escrow={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onRelease={handleReleaseEscrow}
          onDispute={handleDisputeEscrow}
        />
      )}

      {/* Modal */}
      {showCreateModal && (
        <InitiateEscrowModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleSaveEscrow}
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

export default EscrowPage;
