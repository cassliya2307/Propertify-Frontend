import { useState, useRef, useEffect, useMemo } from 'react';
import styles from './PortalNotificationCenter.module.css';

const INITIAL_NOTIFICATIONS = [
  { id: '1', title: 'Property Verified', desc: 'Lekki Gardens asset deed was approved by registry.', time: '2h ago', unread: true, category: 'verification' },
  { id: '2', title: 'Escrow Initiated', desc: 'Hold deposit for CL-104 confirmed.', time: '5h ago', unread: true, category: 'escrow' },
  { id: '3', title: 'Renewal Warning', desc: 'AXA Mansard coverage expires next week.', time: '1d ago', unread: false, category: 'insurance' },
];

function PortalNotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState('all');
  const drawerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (drawerRef.current && !drawerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const unreadCount = useMemo(() => {
    return notifications.filter(n => n.unread).length;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter(n => n.unread);
    }
    return notifications;
  }, [notifications, filter]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const markRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  };

  const archiveNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className={styles.wrapper} ref={drawerRef}>
      {/* Trigger Button */}
      <button
        className={styles.triggerBtn}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notification Center"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
      </button>

      {/* Drawer */}
      {isOpen && (
        <div className={styles.drawer} role="dialog" aria-label="Notifications panel">
          <div className={styles.header}>
            <div className={styles.headerTitleRow}>
              <h3 className={styles.title}>Notifications</h3>
              {unreadCount > 0 && (
                <button className={styles.markAllBtn} onClick={markAllRead}>
                  Mark all read
                </button>
              )}
            </div>
            {/* Filter buttons */}
            <div className={styles.filters}>
              <button
                className={filter === 'all' ? styles.filterActive : ''}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                className={filter === 'unread' ? styles.filterActive : ''}
                onClick={() => setFilter('unread')}
              >
                Unread
              </button>
            </div>
          </div>

          <div className={styles.body}>
            {filteredNotifications.length === 0 ? (
              <div className={styles.empty}>
                <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
                <p>No notifications at the moment.</p>
              </div>
            ) : (
              <div className={styles.list}>
                {filteredNotifications.map(n => (
                  <div key={n.id} className={`${styles.item} ${n.unread ? styles.unreadItem : ''}`}>
                    <div className={styles.itemHeader}>
                      <span className={styles.itemTitle}>{n.title}</span>
                      <span className={styles.itemTime}>{n.time}</span>
                    </div>
                    <p className={styles.itemDesc}>{n.desc}</p>
                    <div className={styles.itemActions}>
                      {n.unread && (
                        <button className={styles.actionBtn} onClick={() => markRead(n.id)}>
                          Mark read
                        </button>
                      )}
                      <button className={`${styles.actionBtn} ${styles.archiveBtn}`} onClick={() => archiveNotification(n.id)}>
                        Archive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PortalNotificationCenter;
