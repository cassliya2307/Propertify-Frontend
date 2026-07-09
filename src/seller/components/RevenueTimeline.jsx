import styles from './RevenueTimeline.module.css';

export default function RevenueTimeline({ transactions = [] }) {
  const points = transactions.length > 0 ? transactions : [
    { id: 'TX-101', description: 'Coordination fee received', date: 'Jul 04, 2026', amount: 50000, type: 'credit' },
    { id: 'TX-102', description: 'Verification service fee deposit', date: 'Jul 02, 2026', amount: -25000, type: 'debit' },
    { id: 'TX-103', description: 'Registry validation escrow payout', date: 'Jun 28, 2026', amount: 14500000, type: 'credit' },
  ];

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Payment Milestones & Activity</h3>
      <p className={styles.subtitle}>Audit trail of payouts and ledger deductions</p>
      
      <div className={styles.timeline}>
        {points.map((t, idx) => (
          <div key={t.id || idx} className={styles.item}>
            <div className={styles.marker}>
              <div className={`${styles.dot} ${t.amount > 0 ? styles.creditDot : styles.debitDot}`} />
              {idx !== points.length - 1 && <div className={styles.line} />}
            </div>
            
            <div className={styles.content}>
              <div className={styles.textRow}>
                <strong className={styles.desc}>{t.description}</strong>
                <span className={`${styles.amount} ${t.amount > 0 ? styles.creditText : styles.debitText}`}>
                  {t.amount > 0 ? '+' : ''}₦{Math.abs(t.amount).toLocaleString()}
                </span>
              </div>
              <div className={styles.metaRow}>
                <span>Ref: #{t.id}</span>
                <span>•</span>
                <span>{t.date}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
