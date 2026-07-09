import styles from './NotificationList.module.css';

export default function NotificationList({ notifications = [], onMarkRead }) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>System Alerts</h3>
          <p className={styles.subtitle}>Unread updates and verification progress alerts</p>
        </div>
        <span className={styles.unreadCount}>
          {notifications.filter(n => !n.read).length} Unread
        </span>
      </div>

      {notifications.length === 0 ? (
        <p className={styles.empty}>You're all caught up! No notifications.</p>
      ) : (
        <div className={styles.list}>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`${styles.item} ${!n.read ? styles.itemUnread : ''}`}
              onClick={() => onMarkRead && onMarkRead(n.id)}
            >
              <div className={styles.itemHeader}>
                <span className={`${styles.category} ${styles[`cat_${n.category?.toLowerCase()}`]}`}>
                  {n.category || 'General'}
                </span>
                <span className={styles.time}>{n.time}</span>
              </div>
              <strong className={styles.itemTitle}>{n.title}</strong>
              <p className={styles.itemText}>{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
