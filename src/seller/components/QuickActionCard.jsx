import styles from './QuickActionCard.module.css';

export default function QuickActionCard({ title, description, actionLabel, icon, onClick }) {
  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.iconWrapper}>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.meta}>
        <h4 className={styles.title}>{title}</h4>
        <p className={styles.description}>{description}</p>
      </div>
      <button className={styles.btn} onClick={(e) => { e.stopPropagation(); onClick && onClick(); }}>
        {actionLabel || 'Proceed'}
      </button>
    </div>
  );
}
