import { useState } from 'react';
import styles from './OwnershipTimeline.module.css';

const DEFAULT_HISTORY = [
  { id: '1', owner: 'Amara Nwosu', period: '2022 - Present', type: 'Deed of Assignment', status: 'verified', docRef: 'DEED-LAG-8821' },
  { id: '2', owner: 'Gbenga Adebayo', period: '2015 - 2022', type: 'Purchase Agreement', status: 'verified', docRef: 'AGR-LAG-1092' },
  { id: '3', owner: 'Lagos State Govt Registry', period: 'Genesis - 2015', type: 'Certificate of Occupancy Allocation', status: 'verified', docRef: 'COFO-LAG-0021' }
];

export default function OwnershipTimeline({ history = DEFAULT_HISTORY, onApprove, onReject, onFlag }) {
  const [timeline, setTimeline] = useState(history);

  const handleFlagInconsistency = (id) => {
    setTimeline(prev =>
      prev.map(item => (item.id === id ? { ...item, status: 'flagged' } : item))
    );
    onFlag && onFlag(id);
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Ownership Verification Registry Timeline</h3>
      
      <div className={styles.timeline}>
        {timeline.map((step, index) => (
          <div key={step.id} className={styles.step}>
            <div className={styles.marker}>
              <div className={`${styles.dot} ${styles[`dot_${step.status}`]}`} />
              {index < timeline.length - 1 && <div className={styles.line} />}
            </div>
            
            <div className={styles.content}>
              <div className={styles.stepHeader}>
                <strong className={styles.owner}>{step.owner}</strong>
                <span className={styles.period}>{step.period}</span>
              </div>
              <p className={styles.desc}>
                Filing Method: <strong>{step.type}</strong> • Ref: <code>{step.docRef}</code>
              </p>
              
              <div className={styles.stepActions}>
                <span className={`${styles.statusBadge} ${styles[`status_${step.status}`]}`}>
                  Status: {step.status}
                </span>
                
                {step.status !== 'flagged' && (
                  <button
                    className={styles.flagBtn}
                    onClick={() => handleFlagInconsistency(step.id)}
                  >
                    Flag Inconsistency
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.overallActions}>
        <button className={styles.rejectBtn} onClick={onReject}>
          Reject Ownership
        </button>
        <button className={styles.approveBtn} onClick={onApprove}>
          Approve Registry Transfer
        </button>
      </div>
    </div>
  );
}
