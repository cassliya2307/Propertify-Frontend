import styles from './VerificationProgress.module.css';

export default function VerificationProgress({ currentStage = 'pending' }) {
  const stages = ['pending', 'assigned', 'in-progress', 'in-review', 'approved', 'completed'];
  const activeIdx = stages.indexOf(currentStage?.toLowerCase()) !== -1 ? stages.indexOf(currentStage?.toLowerCase()) : 0;

  return (
    <div className={styles.bar}>
      {stages.map((stage, idx) => (
        <div key={stage} className={styles.stageItem}>
          <div className={`${styles.node} ${idx <= activeIdx ? styles.nodeActive : ''}`}>
            {idx < activeIdx ? '✓' : idx + 1}
          </div>
          <span className={`${styles.label} ${idx === activeIdx ? styles.labelActive : ''}`}>
            {stage.toUpperCase()}
          </span>
          {idx < stages.length - 1 && (
            <div className={`${styles.connector} ${idx < activeIdx ? styles.connectorActive : ''}`} />
          )}
        </div>
      ))}
    </div>
  );
}
