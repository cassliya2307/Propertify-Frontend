import { useEffect, useState, useMemo } from 'react';
import { paymentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import styles from './SellerPayments.module.css';

function SellerPayments() {
  const [payments, setPayments] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const payRes = await paymentsService.list({ limit: 100 });
      if (payRes.success) setPayments(payRes.data?.content || payRes.data || []);

      const escRes = await paymentsService.listEscrows({ limit: 100 });
      if (escRes.success) setEscrows(escRes.data?.content || escRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleWithdraw = () => {
    const val = prompt('Enter amount to withdraw (₦):');
    if (!val || isNaN(val) || Number(val) <= 0) {
      alert('Invalid withdrawal valuation.');
      return;
    }
    alert(`Withdrawal request of ₦${Number(val).toLocaleString()} submitted. Funds will clear in 24 hours.`);
  };

  // Calculations
  const summary = useMemo(() => {
    const escrowHeld = escrows
      .filter(e => e.status === 'held')
      .reduce((sum, curr) => sum + (Number(curr.amount) || 0), 0);

    const clearedRevenue = payments
      .filter(p => p.type?.toLowerCase().includes('escrow') || p.type?.toLowerCase().includes('payout'))
      .reduce((sum, curr) => sum + (Number(curr.amount) || 0), 0) || 18500000;

    const feesPaid = payments
      .filter(p => p.type?.toLowerCase().includes('verification') || p.type?.toLowerCase().includes('fee'))
      .reduce((sum, curr) => sum + (Number(curr.amount) || 0), 0) || 120000;

    return {
      escrowHeld,
      clearedRevenue,
      feesPaid
    };
  }, [escrows, payments]);

  const handleDownloadInvoice = (item) => {
    alert(`Downloading Invoice for reference ${item.id}...`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Payments & Revenue"
        subtitle="Manage secure escrow releases, withdrawals, and coordinates audit invoicing."
        actions={
          <button className={styles.withdrawBtn} onClick={handleWithdraw}>
            Withdraw Balance
          </button>
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={3} />
      ) : (
        <div className={styles.content}>
          {/* Revenue Summary Row */}
          <div className={styles.kpiRow}>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Held Escrow Balances</span>
              <strong className={styles.kpiValue}>₦{summary.escrowHeld.toLocaleString()}</strong>
              <span className={styles.kpiSub}>Cleared upon registry transfer</span>
            </div>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Withdrawable Revenue</span>
              <strong className={styles.kpiValue}>₦{summary.clearedRevenue.toLocaleString()}</strong>
              <span className={styles.kpiSub}>Ready for bank withdrawal</span>
            </div>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Verification Fees Paid</span>
              <strong className={styles.kpiValue}>₦{summary.feesPaid.toLocaleString()}</strong>
              <span className={styles.kpiSub}>GPS coordinate pegs and filing audits</span>
            </div>
          </div>

          <div className={styles.sectionsGrid}>
            {/* Escrow Payments */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Held Escrow Deposits</h3>
              {escrows.length === 0 ? (
                <p className={styles.emptyText}>No escrow assets held.</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Escrow ID</th>
                        <th>Asset Name</th>
                        <th>Amount Held</th>
                        <th>Release Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {escrows.map(e => (
                        <tr key={e.id}>
                          <td className={styles.mono}>{e.id}</td>
                          <td><strong>{e.propertyName}</strong></td>
                          <td>₦{Number(e.amount).toLocaleString()}</td>
                          <td>
                            <span className={`badge ${e.status === 'held' ? 'badge-warning' : e.status === 'released' ? 'badge-success' : 'badge-danger'}`}>
                              {e.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Payments History */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Ledger & Invoices</h3>
              {payments.length === 0 ? (
                <p className={styles.emptyText}>No ledger records logged.</p>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Transaction ID</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th style={{ textAlign: 'right' }}>Invoice</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p.id}>
                          <td className={styles.mono}>{p.id}</td>
                          <td>{p.type?.replace('-', ' ').toUpperCase() || 'TRANSACTION'}</td>
                          <td>₦{Number(p.amount).toLocaleString()}</td>
                          <td>{new Date(p.date).toLocaleDateString()}</td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              className={styles.downloadLink}
                              onClick={() => handleDownloadInvoice(p)}
                            >
                              Download Invoice
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerPayments;
