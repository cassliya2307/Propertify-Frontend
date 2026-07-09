import styles from './PurchaseTimeline.module.css';

export default function PurchaseTimeline({ currentStage = 'Verification' }) {
  const stages = [
    { label: 'Saved', desc: 'Property bookmarked' },
    { label: 'Verification', desc: 'Survey & coordinate check' },
    { label: 'Legal Review', desc: 'Deed search & lien review' },
    { label: 'Payment', desc: 'Escrow funding confirmed' },
    { label: 'Registry Transfer', desc: 'Registry title clearance' },
    { label: 'Completed', desc: 'Ownership deed issued' }
  ];

  const currentIdx = stages.findIndex(s => s.label.toLowerCase() === currentStage.toLowerCase());

  return (
    <div className={styles.timelineCard}>
      <h3 className={styles.title}>Acquisition Progress Tracker</h3>
      <p className={styles.subtitle}>Current status: <strong className={styles.statusText}>{currentStage}</strong></p>
      
      <div className={styles.steps}>
        {stages.map((stage, idx) => {
          const isDone = idx < currentIdx;
          const isActive = idx === currentIdx;
          return (
            <div
              key={stage.label}
              className={`${styles.step} ${isDone ? styles.stepDone : ''} ${isActive ? styles.stepActive : ''}`}
            >
              <div className={styles.nodeWrapper}>
                <div className={styles.node}>
                  {isDone ? (
                    <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                {idx < stages.length - 1 && <div className={styles.connector} />}
              </div>
              <div className={styles.info}>
                <strong className={styles.label}>{stage.label}</strong>
                <span className={styles.desc}>{stage.desc}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
