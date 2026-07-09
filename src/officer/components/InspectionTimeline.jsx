import styles from './InspectionTimeline.module.css';

export default function InspectionTimeline({ status = 'pending' }) {
  const getStepClass = (stepIndex) => {
    const map = {
      'pending': 1,
      'assigned': 2,
      'in-progress': 3,
      'in-review': 4,
      'approved': 5,
      'completed': 6,
      'verified': 6,
    };
    const currentLevel = map[status?.toLowerCase()] || 1;
    if (currentLevel > stepIndex) return styles.completed;
    if (currentLevel === stepIndex) return styles.active;
    return styles.upcoming;
  };

  return (
    <div className={styles.container}>
      <h4 className={styles.title}>Filing Tracking Timeline</h4>
      <div className={styles.timeline}>
        {/* Step 1 */}
        <div className={`${styles.item} ${getStepClass(1)}`}>
          <div className={styles.marker}>
            <div className={styles.dot} />
            <div className={styles.line} />
          </div>
          <div className={styles.content}>
            <strong>Step 1: Coordinates Logged</strong>
            <span>GPS peg survey logged.</span>
          </div>
        </div>

        {/* Step 2 */}
        <div className={`${styles.item} ${getStepClass(2)}`}>
          <div className={styles.marker}>
            <div className={styles.dot} />
            <div className={styles.line} />
          </div>
          <div className={styles.content}>
            <strong>Step 2: Officer Assigned</strong>
            <span>Inspection auditor appointed.</span>
          </div>
        </div>

        {/* Step 3 */}
        <div className={`${styles.item} ${getStepClass(3)}`}>
          <div className={styles.marker}>
            <div className={styles.dot} />
            <div className={styles.line} />
          </div>
          <div className={styles.content}>
            <strong>Step 3: Field Coordinate Pegs scheduled</strong>
            <span>Physical coordinate checks schedule.</span>
          </div>
        </div>

        {/* Step 4 */}
        <div className={`${styles.item} ${getStepClass(4)}`}>
          <div className={styles.marker}>
            <div className={styles.dot} />
            <div className={styles.line} />
          </div>
          <div className={styles.content}>
            <strong>Step 4: Legal Document Review</strong>
            <span>Title verification checks.</span>
          </div>
        </div>

        {/* Step 5 */}
        <div className={`${styles.item} ${getStepClass(5)}`}>
          <div className={styles.marker}>
            <div className={styles.dot} />
            <div className={styles.line} />
          </div>
          <div className={styles.content}>
            <strong>Step 5: Registry Transfer clearance</strong>
            <span>Final registry validations.</span>
          </div>
        </div>

        {/* Step 6 */}
        <div className={`${styles.item} ${getStepClass(6)}`}>
          <div className={styles.marker}>
            <div className={styles.dot} />
          </div>
          <div className={styles.content}>
            <strong>Step 6: Completed</strong>
            <span>Verified asset status complete.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
