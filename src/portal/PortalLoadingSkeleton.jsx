import styles from './PortalLoadingSkeleton.module.css';

export function SkeletonBlock({ width = '100%', height = '16px', radius = '6px', className = '' }) {
  return (
    <div
      className={`${styles.block} ${className}`}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.cardHeader}>
        <SkeletonBlock width="44px" height="44px" radius="10px" />
        <div className={styles.cardHeaderText}>
          <SkeletonBlock width="55%" height="14px" />
          <SkeletonBlock width="35%" height="12px" />
        </div>
      </div>
      <div className={styles.cardLines}>
        {Array.from({ length: lines }).map((_, i) => (
          <SkeletonBlock key={i} width={i % 2 === 0 ? '90%' : '70%'} height="13px" />
        ))}
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className={styles.tableWrapper} aria-hidden="true">
      <div className={styles.tableHeader}>
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonBlock key={i} width="80px" height="11px" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className={styles.tableRow}>
          {Array.from({ length: cols }).map((_, c) => (
            <SkeletonBlock key={c} width={c === 0 ? '110px' : '85%'} height="13px" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className={styles.dashboard} aria-label="Loading content" aria-busy="true">
      {/* Hero skeleton */}
      <div className={styles.heroSkeleton}>
        <SkeletonBlock width="280px" height="28px" radius="8px" />
        <SkeletonBlock width="200px" height="15px" radius="6px" />
        <div className={styles.heroActions}>
          <SkeletonBlock width="120px" height="36px" radius="8px" />
          <SkeletonBlock width="100px" height="36px" radius="8px" />
        </div>
      </div>
      {/* Stats row */}
      <div className={styles.statsRow}>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={styles.statSkeleton}>
            <SkeletonBlock width="40px" height="40px" radius="10px" />
            <SkeletonBlock width="65%" height="26px" radius="6px" />
            <SkeletonBlock width="85%" height="11px" radius="4px" />
          </div>
        ))}
      </div>
      {/* Main content */}
      <SkeletonTable rows={5} cols={5} />
    </div>
  );
}

export default function PortalLoadingSkeleton({ type = 'dashboard', rows, cols }) {
  // If rows is explicitly provided, show a table skeleton with that many rows
  if (rows !== undefined) return <SkeletonTable rows={rows} cols={cols || 5} />;
  if (type === 'table')   return <SkeletonTable />;
  if (type === 'card')    return <SkeletonCard />;
  if (type === 'cards')   return (
    <div className={styles.cardsGrid}>
      {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
    </div>
  );
  return <SkeletonDashboard />;
}
