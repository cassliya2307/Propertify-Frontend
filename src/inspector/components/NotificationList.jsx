import styles from './NotificationList.module.css';

export default function NotificationList({ notifications = [], onMarkRead }) {
  return (
    <div className={styles.list}>
      {notifications.map(n => (
        <div
          key={n.id}
          className={`${styles.item} ${!n.read ? styles.unread : ''}`}
          onClick={() => onMarkRead && onMarkRead(n.id)}
        >
          <div className={styles.header}>
            <span className={`${styles.category} ${styles[`cat_${n.category?.toLowerCase()}`]}`}>
              {n.category || 'System'}
            </span>
            <span className={styles.time}>{n.time}</span>
          </div>
          <h5 className={styles.title}>
            {!n.read && <span className={styles.dot} />}
            {n.title}
          </h5>
          <p className={styles.text}>{n.message}</p>
        </div>
      ))}
    </div>
  );
}
