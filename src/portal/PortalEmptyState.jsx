import styles from './PortalEmptyState.module.css';

const ICONS = {
  properties: (
    <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M8 56V28L32 8l24 20v28H8z"/><rect x="22" y="36" width="20" height="20"/>
    </svg>
  ),
  documents: (
    <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M12 8h28l12 12v36H12V8z"/><path d="M40 8v12h12"/>
      <line x1="20" y1="30" x2="44" y2="30"/><line x1="20" y1="38" x2="44" y2="38"/><line x1="20" y1="46" x2="32" y2="46"/>
    </svg>
  ),
  messages: (
    <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M56 40c0 4.4-3.6 8-8 8H20L8 56V16c0-4.4 3.6-8 8-8h32c4.4 0 8 3.6 8 8v24z"/>
      <line x1="20" y1="24" x2="44" y2="24"/><line x1="20" y1="32" x2="36" y2="32"/>
    </svg>
  ),
  search: (
    <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="28" cy="28" r="18"/><path d="M46 46l12 12" strokeLinecap="round"/>
    </svg>
  ),
  notifications: (
    <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M32 6a6 6 0 0 1 6 6v2a20 20 0 0 1 14 19v4H12v-4a20 20 0 0 1 14-19V12a6 6 0 0 1 6-6z"/>
      <path d="M26 51a6 6 0 0 0 12 0"/>
    </svg>
  ),
  default: (
    <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <rect x="8" y="12" width="48" height="40" rx="4"/>
      <line x1="20" y1="28" x2="44" y2="28"/><line x1="20" y1="36" x2="36" y2="36"/>
    </svg>
  ),
};

export default function PortalEmptyState({
  icon = 'default',
  title = 'Nothing here yet',
  description = 'When items are added, they will appear here.',
  action,
  onAction,
  actionLabel = 'Get Started',
  secondaryAction,
  secondaryLabel = 'Learn More',
}) {
  // Support both `action` and `onAction` prop names
  const resolvedAction = action || onAction;
  const resolvedIcon = typeof icon === 'string' ? (ICONS[icon] || ICONS.default) : icon;

  return (
    <div className={styles.wrapper} role="status" aria-label={title}>
      <div className={styles.iconWrap} aria-hidden="true">
        {resolvedIcon}
      </div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.desc}>{description}</p>
      {(resolvedAction || secondaryAction) && (
        <div className={styles.actions}>
          {resolvedAction && (
            <button className={styles.primaryBtn} onClick={resolvedAction}>
              {actionLabel}
            </button>
          )}
          {secondaryAction && (
            <button className={styles.secondaryBtn} onClick={secondaryAction}>
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
