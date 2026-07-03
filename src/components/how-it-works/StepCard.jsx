import styles from './StepCard.module.css';

const stepIcons = {
  1: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
      <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  2: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
      <path d="M12 16V4M12 4l-4 4M12 4l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 16v3a2 2 0 002 2h10a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  3: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
  4: (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
      <path d="M4 20V10M10 20V4M16 20v-7M20 20v-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
};

function StepCard({ number, title, description }) {
  return (
    <div className={styles.stepCard}>
      <div className={styles.stepCardIcon}>
        <span className={styles.stepCardBadge}>{number}</span>
        {stepIcons[number]}
      </div>
      <h3 className={styles.stepCardTitle}>{title}</h3>
      <p className={styles.stepCardDescription}>{description}</p>
    </div>
  );
}

export default StepCard;