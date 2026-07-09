import styles from './OwnershipTimeline.module.css';

const DEFAULT_STEPS = [
  { id: '1', year: '2015', title: 'Registry Deed Registered', desc: 'Property registered under original deed by seller owner.' },
  { id: '2', year: '2020', title: 'Tax Clearance Certified', desc: 'Lagos State Internal Revenue Service stamped.' },
  { id: '3', year: '2026', title: 'Verification Request Filed', desc: 'Current escrow transaction transfer request logged.' }
];

export default function OwnershipTimeline({ steps = DEFAULT_STEPS, encumbrances = 'No pending litigation checked.', onApprove, onReject, onEscalate }) {
  return (
    <div className={styles.container}>
      <h4 className={styles.sectionTitle}>Chain of Title Timeline</h4>
      <div className={styles.timeline}>
        {steps.map((s, index) => (
          <div key={s.id} className={styles.step}>
            <div className={styles.marker}>
              <div className={styles.dot} />
              {index < steps.length - 1 && <div className={styles.line} />}
            </div>
            <div className={styles.content}>
              <span className={styles.year}>{s.year}</span>
              <strong className={styles.stepTitle}>{s.title}</strong>
              <p className={styles.desc}>{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.encumbrancesCard}>
        <span className={styles.cardLabel}>Registry & Litigation Encumbrances</span>
        <p className={styles.encumbrancesText}>{encumbrances}</p>
      </div>

      <div className={styles.actions}>
        <button className={styles.rejectBtn} onClick={onReject}>Reject Trace</button>
        <button className={styles.escalateBtn} onClick={onEscalate}>Escalate Case</button>
        <button className={styles.approveBtn} onClick={onApprove}>Approve Trace</button>
      </div>
    </div>
  );
}
