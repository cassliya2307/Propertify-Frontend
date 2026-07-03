import ScoreGauge from '../verification-summary/ScoreGauge.jsx';
import styles from './TrustScoreCard.module.css';

const breakdown = [
  { label: 'Ownership Check', value: 95 },
  { label: 'Survey Validation', value: 88 },
  { label: 'Legal Review', value: 92 },
  { label: 'Registry Verification', value: 80 },
];

function TrustScoreCard() {
  return (
    <article className={styles.trustCard}>
      <div className={styles.trustCardHeader}>
        <div>
          <span className={styles.trustCardEyebrow}>PROPERTY</span>
          <h3 className={styles.trustCardTitle}>Lekki Phase 1 Duplex</h3>
        </div>
        <button type="button" className={styles.trustCardMenu} aria-label="More options">
          ⋮
        </button>
      </div>

      <div className={styles.trustCardTop}>
        <ScoreGauge score={86} size={104} label="Trust Score" />

        <div className={styles.trustCardStatus}>
          <span className={styles.trustCardStatusLabel}>STATUS</span>
          <span className={styles.trustCardStatusValue}>Low Risk</span>
          <span className={styles.trustCardRiskBadge}>LOW RISK</span>
          <p className={styles.trustCardStatusNote}>
            <span className={styles.trustCardCheck} aria-hidden="true">✓</span>
            This property has been verified and assessed.
          </p>
        </div>
      </div>

      <div className={styles.trustCardBreakdown}>
        <span className={styles.trustCardBreakdownTitle}>VERIFICATION BREAKDOWN</span>

        {breakdown.map((item, index) => (
          <div className={styles.trustCardRow} key={item.label}>
            <span className={styles.trustCardRowLabel}>{item.label}</span>
            <div className={styles.trustCardBarTrack}>
              <div
                className={styles.trustCardBarFill}
                style={{ '--progress': `${item.value}%`, '--delay': `${index * 120}ms` }}
              />
            </div>
            <span className={styles.trustCardRowValue}>{item.value}%</span>
          </div>
        ))}
      </div>

      <div className={styles.trustCardFooter}>
        <span className={styles.trustCardUpdated}>Last updated: May 24, 2024</span>
        <button type="button" className={`btn btn-secondary ${styles.trustCardReportBtn}`}>
          View Full Report
        </button>
      </div>
    </article>
  );
}

export default TrustScoreCard;
