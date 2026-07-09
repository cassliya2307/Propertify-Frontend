import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import PaymentTable from '../components/PaymentTable.jsx';
import PaymentDrawer from '../components/PaymentDrawer.jsx';
import CreatePaymentModal from '../components/CreatePaymentModal.jsx';
import { paymentsService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './PaymentsPage.module.css';

const DEFAULT_FILTERS = {
  search: '',
  type: '',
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

function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [allPaymentsForStats, setAllPaymentsForStats] = useState([]);
  const [escrowsCount, setEscrowsCount] = useState(0);
  const [escrowTotal, setEscrowTotal] = useState(0);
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
      const res = await paymentsService.list({ limit: 1000 });
      if (res.success) {
        setAllPaymentsForStats(res.data || []);
      }

      // Fetch escrow accounts count & total held amount to compute KPIs
      const escRes = await paymentsService.listEscrows({ limit: 1000 });
      if (escRes.success) {
        const list = escRes.data || [];
        setEscrowsCount(list.length);
        const total = list.filter(e => e.status === 'held').reduce((acc, e) => acc + e.amount, 0);
        setEscrowTotal(total);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchPayments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await paymentsService.list({
        search: debouncedSearch,
        type: filters.type,
        status: filters.status,
        limit: 1000
      });
      if (res.success) {
        setPayments(res.data || []);
      }
    } catch (err) {
      showToast('Failed to load transaction ledger.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allPaymentsForStats;
    const completed = list.filter(p => p.status === 'completed' || p.status === 'successful');
    const revenue = completed.reduce((acc, p) => acc + (p.amount || 0), 0);
    const refunds = list.filter(p => p.status === 'refunded').length;

    return {
      totalRevenue: `₦${revenue.toLocaleString()}`,
      pending: list.filter(p => p.status === 'pending').length,
      successful: completed.length,
      failed: list.filter(p => p.status === 'failed').length,
      escrowBalance: `₦${escrowTotal.toLocaleString()}`,
      refundsCount: refunds
    };
  }, [allPaymentsForStats, escrowTotal]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchPayments();
    loadStats();
    showToast('Payment ledger refreshed.');
  }, [fetchPayments, loadStats, showToast]);

  const handleSavePayment = async (payload) => {
    try {
      const res = await paymentsService.create(payload);
      if (res.success) {
        showToast('Payment transaction recorded successfully.');
        fetchPayments();
        loadStats();
      }
    } catch (err) {
      showToast('Failed to create payment.', 'error');
    }
  };

  const handleRefundTrigger = async (paymentItem) => {
    const choice = window.confirm(`Initiate refund for Transaction ID: ${paymentItem.id} for the full amount of ₦${paymentItem.amount.toLocaleString()}?`);
    if (!choice) return;

    try {
      const res = await paymentsService.updateStatus(paymentItem.id, {
        status: 'refunded',
        refundAmount: paymentItem.amount
      });
      if (res.success) {
        showToast(`Refund processed successfully for transaction ${paymentItem.id}.`);
        fetchPayments();
        loadStats();
      }
    } catch (err) {
      showToast('Refund process failed.', 'error');
    }
  };

  const handleExportCSV = useCallback(() => {
    if (payments.length === 0) {
      showToast('No transaction logs to export.', 'error');
      return;
    }
    const headers = ['Transaction ID', 'Property Title', 'Property ID', 'Buyer Name', 'Seller Name', 'Type', 'Amount (NGN)', 'Method', 'Status', 'Date'];
    const rows = payments.map(p => [
      p.id,
      p.propertyName,
      p.propertyId,
      p.buyerName,
      p.sellerName,
      p.type,
      p.amount,
      p.paymentMethod || 'Bank Transfer',
      p.status,
      p.date
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_payments_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [payments, showToast]);

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Payments & Escrow</h1>
          <p className={styles.pageSubtitle}>
            Monitor all financial transactions, escrow balances and payment activities.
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
            Create Payment
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Total Revenue" value={stats.totalRevenue} color="blue" />
        <DashboardCard title="Pending Payments" value={stats.pending.toString()} color="orange" />
        <DashboardCard title="Successful Payments" value={stats.successful.toString()} color="green" />
        <DashboardCard title="Failed Payments" value={stats.failed.toString()} color="red" />
        <DashboardCard title="Escrow Balance" value={stats.escrowBalance} color="purple" />
        <DashboardCard title="Refund Requests" value={stats.refundsCount.toString()} color="yellow" />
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
                  placeholder="Search by ID, property, buyer, or seller..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Type select */}
              <select
                className={styles.select}
                value={filters.type}
                onChange={e => handleFilterChange('type', e.target.value)}
              >
                <option value="">All Payment Types</option>
                <option value="verification-fee">Verification Fee</option>
                <option value="trust-score-fee">Trust Score Fee</option>
                <option value="property-purchase">Property Purchase</option>
                <option value="escrow-deposit">Escrow Deposit</option>
                <option value="insurance-premium">Insurance Premium</option>
                <option value="inspection-fee">Inspection Fee</option>
                <option value="legal-review-fee">Legal Review Fee</option>
                <option value="registry-fee">Registry Fee</option>
              </select>

              {/* Status Select */}
              <select
                className={styles.select}
                value={filters.status}
                onChange={e => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            <div className={styles.metaRow}>
              <span>Showing <strong>{payments.length}</strong> of <strong>{allPaymentsForStats.length}</strong> transactions</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading transactions...</p>
          </div>
        ) : (
          <PaymentTable
            payments={payments}
            onView={(p) => setDrawerTarget(p)}
            onRefund={handleRefundTrigger}
          />
        )}
      </div>

      {/* Drawer */}
      {drawerTarget && (
        <PaymentDrawer
          payment={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onRefund={handleRefundTrigger}
        />
      )}

      {/* Modal */}
      {showCreateModal && (
        <CreatePaymentModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleSavePayment}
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

export default PaymentsPage;
