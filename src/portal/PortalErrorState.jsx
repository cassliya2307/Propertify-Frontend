import styles from './PortalErrorState.module.css';

export default function PortalErrorState({
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  onRetry,
  retryLabel = 'Try Again',
  offline = false,
}) {
  return (
    <div className={styles.wrapper} role="alert" aria-live="assertive">
      <div className={styles.iconWrap} aria-hidden="true">
        {offline ? (
          <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M8 8l48 48M24 16.7A24 24 0 0 1 56 40M8 40a24 24 0 0 1 7-16.7"/>
            <path d="M16 40a16 16 0 0 1 4.7-11.3M43.3 28.7A16 16 0 0 1 48 40M24 40a8 8 0 0 1 16 0M32 52v2"/>
          </svg>
        ) : (
          <svg viewBox="0 0 64 64" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="32" cy="32" r="24"/>
            <line x1="32" y1="20" x2="32" y2="36" strokeLinecap="round"/>
            <circle cx="32" cy="44" r="1.5" fill="currentColor"/>
          </svg>
        )}
      </div>
      <h3 className={styles.title}>{offline ? 'You\'re offline' : title}</h3>
      <p className={styles.message}>
        {offline ? 'Check your internet connection and try again.' : message}
      </p>
      {onRetry && (
        <button className={styles.retryBtn} onClick={onRetry} aria-label={retryLabel}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 4v6h6M23 20v-6h-6"/>
            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
          </svg>
          {retryLabel}
        </button>
      )}
    </div>
  );
}
