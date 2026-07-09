import styles from './QuickActionCard.module.css';

export default function QuickActionCard({ title, description, actionLabel, icon, onClick }) {
  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.header}>
        <span className={styles.icon}>{icon}</span>
        <h4 className={styles.title}>{title}</h4>
      </div>
      <p className={styles.description}>{description}</p>
      <button className={styles.btn}>{actionLabel} &rarr;</button>
    </div>
  );
}
