import { useState, useMemo } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './PaymentDrawer.module.css';

const TYPE_LABELS = {
  'verification-fee': 'Verification Fee',
  'trust-score-fee': 'Trust Score Fee',
  'property-purchase': 'Property Purchase',
  'escrow-deposit': 'Escrow Deposit',
  'insurance-premium': 'Insurance Premium',
  'inspection-fee': 'Inspection Fee',
  'legal-review-fee': 'Legal Review Fee',
  'registry-fee': 'Registry Fee',
};

function PaymentDrawer({
  payment,
  onClose,
  onRefund
}) {
  const [activeTab, setActiveTab] = useState('overview');

  const formattedAmount = useMemo(() => {
    return `₦${Number(payment.amount).toLocaleString()}`;
  }, [payment.amount]);

  // Mock Gateway payload details
  const gatewayLog = useMemo(() => {
    return {
      gateway: 'Paystack Core API v3',
      reference: `PSTK-${payment.id}-${92384}`,
      channel: payment.paymentMethod || 'Bank Transfer',
      ip_address: '102.89.34.12',
      fees_charged_ngn: Math.round(payment.amount * 0.015),
      authorization: {
        card_type: 'Mastercard Debit',
        last4: '4112',
        exp_month: '12',
        exp_year: '28',
        bank: 'Access Bank PLC'
      },
      message: 'Approved by Financial Institution'
    };
  }, [payment]);

  // Payment timeline details
  const timeline = useMemo(() => {
    return [
      { step: 'Payment Request Initiated', time: `${payment.date} 09:14 AM`, desc: 'Buyer initialized checkout session.' },
      { step: 'Gateway Auth Success', time: `${payment.date} 09:15 AM`, desc: `Processor returned auth code ${gatewayLog.reference}.` },
      { step: 'Cleared & Credited', time: `${payment.date} 09:17 AM`, desc: `Settlement ledger successfully credited. Status: ${payment.status}.` },
    ];
  }, [payment, gatewayLog]);

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close transaction drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <div className={styles.headerBadgeRow}>
                <span className={styles.txnId}>{payment.id}</span>
                <StatusBadge status={payment.status} />
              </div>
              <h2 className={styles.title}>{TYPE_LABELS[payment.type] || payment.type}</h2>
            </div>
          </div>
          <button className={styles.closePanelBtn} onClick={onClose}>Close panel</button>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button className={activeTab === 'overview' ? styles.tabActive : ''} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={activeTab === 'receipt' ? styles.tabActive : ''} onClick={() => setActiveTab('receipt')}>Invoice & Receipt</button>
          <button className={activeTab === 'gateway' ? styles.tabActive : ''} onClick={() => setActiveTab('gateway')}>Gateway Response</button>
        </div>

        {/* Body content */}
        <div className={styles.content}>
          <div className={styles.panelContent}>
            
            {activeTab === 'overview' && (
              <>
                <div className={styles.amountCard}>
                  <span className={styles.amountLabel}>Total Settled</span>
                  <span className={styles.amountValue}>{formattedAmount}</span>
                  <span className={styles.amountCurrency}>Currency: NGN (Nigerian Naira)</span>
                </div>

                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Filing Details</h3>
                  <div className={styles.detailsGrid}>
                    <div>
                      <label>Target Asset</label>
                      <span>{payment.propertyName} (ID: #{payment.propertyId})</span>
                    </div>
                    <div>
                      <label>Checkout Payer (Buyer)</label>
                      <span>{payment.buyerName}</span>
                    </div>
                    <div>
                      <label>Registry Escrow Payee</label>
                      <span>{payment.sellerName}</span>
                    </div>
                    <div>
                      <label>Method</label>
                      <span>{payment.paymentMethod || 'Bank Transfer'}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Ledger Timeline</h3>
                  <div className={styles.timeline}>
                    {timeline.map((step, idx) => (
                      <div key={idx} className={styles.timelineItem}>
                        <div className={styles.timelineDot} />
                        <div className={styles.timelineContent}>
                          <span className={styles.timelineDate}>{step.time}</span>
                          <span className={styles.timelineTitle}>{step.step}</span>
                          <span className={styles.timelineDesc}>{step.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'receipt' && (
              <div className={styles.receiptContainer}>
                <div className={styles.receiptHeader}>
                  <span className={styles.logoText}>PROPERTIFY FINANCIALS</span>
                  <span className={styles.receiptTag}>TAX INVOICE / RECEIPT</span>
                </div>
                <div className={styles.receiptBody}>
                  <div className={styles.receiptRow}>
                    <span>Transaction Reference</span>
                    <strong>{payment.id}</strong>
                  </div>
                  <div className={styles.receiptRow}>
                    <span>Date Filed</span>
                    <strong>{new Date(payment.date).toLocaleDateString()}</strong>
                  </div>
                  <div className={styles.receiptRow}>
                    <span>Payer Account</span>
                    <strong>{payment.buyerName}</strong>
                  </div>
                  <div className={styles.receiptRow}>
                    <span>Payee Registry Account</span>
                    <strong>{payment.sellerName}</strong>
                  </div>
                  <div className={styles.divider} />
                  <div className={styles.receiptRow}>
                    <span>Filing Item</span>
                    <strong>{TYPE_LABELS[payment.type] || payment.type}</strong>
                  </div>
                  <div className={styles.receiptRow}>
                    <span>Asset ID</span>
                    <strong>#{payment.propertyId}</strong>
                  </div>
                  <div className={styles.divider} />
                  <div className={`${styles.receiptRow} ${styles.receiptTotal}`}>
                    <span>Total Settled</span>
                    <strong>{formattedAmount}</strong>
                  </div>
                </div>
                <div className={styles.receiptFooter}>
                  <p>Secured by Propertify Escrow Ledger vaults. This is a computer generated document. No signature required.</p>
                  <button className={styles.printBtn} onClick={() => window.print()}>Print Receipt</button>
                </div>
              </div>
            )}

            {activeTab === 'gateway' && (
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Gateway Payload (Raw Response)</h3>
                <pre className={styles.jsonDump}>
                  {JSON.stringify(gatewayLog, null, 2)}
                </pre>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentDrawer;
