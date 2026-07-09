import styles from './QuickActionCard.module.css';

export default function QuickActionCard({ title, description, icon, onClick }) {
  return (
    <button className={styles.card} onClick={onClick}>
      <div className={styles.iconWrapper}>
        {icon}
      </div>
      <div className={styles.meta}>
        <strong className={styles.title}>{title}</strong>
        <p className={styles.desc}>{description}</p>
      </div>
      <div className={styles.arrow}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </button>
  );
}
