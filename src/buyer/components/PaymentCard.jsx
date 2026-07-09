import styles from './PaymentCard.module.css';

export default function PaymentCard({ escrowBalance = 0, verificationFees = 0, insurancePayments = 0, transactions = [] }) {
  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Secured Funds Ledger</h3>
      <p className={styles.subtitle}>Escrow holding and platform service fees</p>
      
      <div className={styles.stats}>
        <div className={styles.stat}>
          <label className={styles.statLabel}>Escrow Balance</label>
          <strong className={styles.statValue}>₦{Number(escrowBalance).toLocaleString()}</strong>
        </div>
        <div className={styles.stat}>
          <label className={styles.statLabel}>Verification Fees</label>
          <span className={styles.statValueMinor}>₦{Number(verificationFees).toLocaleString()}</span>
        </div>
        <div className={styles.stat}>
          <label className={styles.statLabel}>Insurance cover Premiums</label>
          <span className={styles.statValueMinor}>₦{Number(insurancePayments).toLocaleString()}</span>
        </div>
      </div>

      <div className={styles.ledger}>
        <h4 className={styles.ledgerTitle}>Recent Payments Log</h4>
        {transactions.length === 0 ? (
          <p className={styles.empty}>No transaction records logged.</p>
        ) : (
          <div className={styles.txList}>
            {transactions.slice(0, 3).map((t, idx) => (
              <div key={idx} className={styles.txItem}>
                <div>
                  <span className={styles.txDesc}>{t.description || t.reference}</span>
                  <span className={styles.txDate}>{new Date(t.date || t.createdDate).toLocaleDateString()}</span>
                </div>
                <span className={styles.txAmount}>
                  {t.type === 'escrow' ? '' : '-'} ₦{Number(t.amount || t.price).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
