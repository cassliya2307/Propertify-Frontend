import ScoreGauge from './ScoreGauge.jsx';
import { verificationItems } from '../../data/verification.js';
import styles from './VerificationSummary.module.css';

const itemIcons = {
  ownership: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path d="M7 3h7l4 4v14a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  survey: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  registry: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  legal: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path d="M12 3v18M7 6l-4 8h8l-4-8zM17 6l-4 8h8l-4-8z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  encumbrance: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
};

function VerificationSummary() {
  return (
    <div className={styles.verificationSummary}>
      <h2 className={styles.verificationSummaryTitle}>
        Your Property. Our Verification. Total Peace of Mind.
      </h2>

      <div className={styles.verificationSummaryBody}>
        <div className={styles.verificationSummaryScore}>
          <ScoreGauge score={86} size={130} label="Property Trust Score" />
          <span className={styles.verificationSummaryRiskPill}>LOW RISK</span>
        </div>

        <div className={styles.verificationSummaryList}>
          {verificationItems.map((item) => (
            <div className={styles.verificationSummaryItem} key={item.title}>
              <span className={styles.verificationSummaryItemIcon} aria-hidden="true">
                {itemIcons[item.icon]}
              </span>

              <span className={styles.verificationSummaryItemText}>
                <span className={styles.verificationSummaryItemTitle}>{item.title}</span>
                <span className={styles.verificationSummaryItemDescription}>
                  {item.description}
                </span>
              </span>

              <span
                className={`${styles.verificationSummaryBadge} ${
                  item.status === 'Verified'
                    ? styles.verificationSummaryBadgeVerified
                    : styles.verificationSummaryBadgeRisk
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VerificationSummary;