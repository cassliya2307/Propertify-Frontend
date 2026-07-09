import { useEffect, useState, useMemo } from 'react';
import { paymentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import styles from './BuyerPayments.module.css';

function BuyerPayments() {
  const [payments, setPayments] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPayments() {
      setIsLoading(true);
      try {
        const payRes = await paymentsService.list({ limit: 100 });
        if (payRes.success) setPayments(payRes.data || []);

        const escRes = await paymentsService.listEscrows({ limit: 100 });
        if (escRes.success) setEscrows(escRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPayments();
  }, []);

  const handlePayFee = () => {
    alert('Routing to payment gateway integration (Paystack/Flutterwave)...');
  };

  // Calculations
  const escrowTotal = useMemo(() => {
    return escrows
      .filter(e => e.status === 'held')
      .reduce((sum, curr) => sum + (Number(curr.amount) || 0), 0);
  }, [escrows]);

  const verificationTotal = useMemo(() => {
    return payments
      .filter(p => p.type?.toLowerCase().includes('verification') || p.type?.toLowerCase().includes('fee') || p.description?.toLowerCase().includes('verification'))
      .reduce((sum, curr) => sum + (Number(curr.amount) || 0), 0) || 150000;
  }, [payments]);

  const insuranceTotal = useMemo(() => {
    return payments
      .filter(p => p.type?.toLowerCase().includes('insurance') || p.type?.toLowerCase().includes('premium') || p.description?.toLowerCase().includes('insurance'))
      .reduce((sum, curr) => sum + (Number(curr.amount) || 0), 0) || 350000;
  }, [payments]);

  const handleDownloadInvoice = (item) => {
    alert(`Downloading Invoice for transaction ${item.id}...`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Payments & Escrow"
        subtitle="Verify details of transaction clearances, security escrow holdings, and billing history."
        actions={
          <button className={styles.payBtn} onClick={handlePayFee}>
            Pay Verification Fee
          </button>
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={3} />
      ) : (
        <div className={styles.content}>
          {/* KPI Summary Block */}
          <div className={styles.kpiRow}>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Escrow Balance</span>
              <strong className={styles.kpiValue}>₦{escrowTotal.toLocaleString()}</strong>
              <span className={styles.kpiTrend}>Held in Secure Vault</span>
            </div>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Verification Fees</span>
              <strong className={styles.kpiValue}>₦{verificationTotal.toLocaleString()}</strong>
              <span className={styles.kpiTrend}>Filing and coordinates audits</span>
            </div>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Insurance Payments</span>
              <strong className={styles.kpiValue}>₦{insuranceTotal.toLocaleString()}</strong>
              <span className={styles.kpiTrend}>Accumulated premium protection</span>
            </div>
          </div>

          <div className={styles.sectionsGrid}>
            {/* Left Side: Tables */}
            <div className={styles.mainPanel}>
              {/* Escrow status */}
              <div className={styles.card}>
                <h3 className={styles.cardTitle}>Security Escrow Holdings</h3>
                {escrows.length === 0 ? (
                  <p className={styles.emptyText}>No escrow assets held.</p>
                ) : (
                  <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Escrow ID</th>
                          <th>Asset</th>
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

              {/* Payments & Invoices History */}
              <div className={styles.card}>
                <h3 className={styles.cardTitle}>Invoices & Transactions Ledger</h3>
                {payments.length === 0 ? (
                  <p className={styles.emptyText}>No billing records logged.</p>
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
                            <td>{p.type?.replace('-', ' ').toUpperCase() || 'PAYMENT'}</td>
                            <td>₦{Number(p.amount).toLocaleString()}</td>
                            <td>{new Date(p.date).toLocaleDateString()}</td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                className={styles.downloadLink}
                                onClick={() => handleDownloadInvoice(p)}
                              >
                                Download PDF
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

            {/* Right Side: Payment Methods */}
            <div className={styles.sidePanel}>
              <div className={styles.card}>
                <h3 className={styles.cardTitle}>Payment Methods</h3>
                <p className={styles.cardSubtitle}>Manage your verified cards and funding sources</p>

                <div className={styles.methodsList}>
                  <div className={styles.methodItem}>
                    <div className={styles.methodIcon}>💳</div>
                    <div className={styles.methodMeta}>
                      <strong>Visa ending in 4242</strong>
                      <span>Expires 12/28 • Primary</span>
                    </div>
                  </div>

                  <div className={styles.methodItem}>
                    <div className={styles.methodIcon}>🏦</div>
                    <div className={styles.methodMeta}>
                      <strong>Access Bank Account</strong>
                      <span>Account: *******2918</span>
                    </div>
                  </div>
                </div>

                <button
                  className={styles.addMethodBtn}
                  onClick={() => alert('Routing to secure payment processor integration...')}
                >
                  Add Payment Method
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuyerPayments;
