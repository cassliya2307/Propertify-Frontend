import { useEffect, useState, useMemo } from 'react';
import { usersService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import styles from './SellerNotifications.module.css';

function SellerNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadNotifications() {
      setIsLoading(true);
      try {
        const res = await usersService.getNotifications();
        if (res.success && res.data) {
          // Map to seller categories
          const mapped = res.data.map((n, i) => {
            const categories = ['Offers', 'Verification', 'Payments', 'Documents', 'System'];
            return {
              ...n,
              category: categories[i % categories.length]
            };
          });
          setNotifications(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadNotifications();
  }, []);

  const handleMarkRead = (id) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const matchFilter = filter === 'all' || n.category?.toLowerCase() === filter.toLowerCase();
      const matchSearch = search === '' ||
                          n.title?.toLowerCase().includes(search.toLowerCase()) ||
                          n.message?.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [notifications, filter, search]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Notifications"
        subtitle="Stay updated with buyer offers, verification reports, and payout clearances."
        actions={
          unreadCount > 0 && (
            <button className={styles.markAllBtn} onClick={handleMarkAllRead}>
              Mark all as read
            </button>
          )
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.card}>
          <div className={styles.toolbar}>
            <div className={styles.filters}>
              {['all', 'offers', 'verification', 'payments', 'documents', 'system'].map(cat => (
                <button
                  key={cat}
                  className={`${styles.filterBtn} ${filter === cat ? styles.filterActive : ''}`}
                  onClick={() => setFilter(cat)}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            <div className={styles.searchWrapper}>
              <input
                type="search"
                placeholder="Search alerts..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          {filteredNotifications.length === 0 ? (
            <PortalEmptyState
              title="No alerts found"
              description="You have no notifications matching this selection."
            />
          ) : (
            <div className={styles.list}>
              {filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`${styles.item} ${!n.read ? styles.itemUnread : ''}`}
                  onClick={() => handleMarkRead(n.id)}
                >
                  <div className={styles.itemHeader}>
                    <span className={`${styles.category} ${styles[`cat_${n.category?.toLowerCase()}`]}`}>
                      {n.category}
                    </span>
                    <span className={styles.time}>{n.time}</span>
                  </div>
                  <strong className={styles.itemTitle}>
                    {!n.read && <span className={styles.unreadDot} />}
                    {n.title}
                  </strong>
                  <p className={styles.itemText}>{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SellerNotifications;
