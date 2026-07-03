import styles from './CtaBanner.module.css';

function CtaBanner() {
  return (
    <section className={styles.ctaBanner}>
      <div className={styles.ctaBannerLeft}>
        <span className={styles.ctaBannerIcon} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
            <path
              d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M8.5 12l2.5 2.5L15.5 9"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <div>
          <h2 className={styles.ctaBannerTitle}>Verify First. Invest With Confidence.</h2>
          <p className={styles.ctaBannerSubtitle}>
            Protect your next property transaction with trusted verification and insurance.
          </p>
        </div>
      </div>

      <div className={styles.ctaBannerActions}>
        <button type="button" className="btn btn-primary">
          Start Verification
          <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="btn btn-secondary">
          Speak With An Expert
        </button>
      </div>
    </section>
  );
}

export default CtaBanner;