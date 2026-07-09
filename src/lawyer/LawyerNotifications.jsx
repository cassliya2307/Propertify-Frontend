import { useEffect, useState, useMemo } from 'react';
import { notificationsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import NotificationList from '../inspector/components/NotificationList.jsx';
import styles from './LawyerNotifications.module.css';

function LawyerNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadNotifications() {
      setIsLoading(true);
      try {
        const res = await notificationsService.list();
        if (res.success && res.data) {
          // Map category labels to lawyer domains
          const mapped = res.data.map((n, i) => {
            const categories = ['Assignments', 'Documents', 'Registry', 'Disputes', 'Deadlines'];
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

  const handleMarkRead = async (id) => {
    try {
      const res = await notificationsService.markRead(id);
      if (res.success) {
        setNotifications(prev =>
          prev.map(n => (n.id === id ? { ...n, read: true } : n))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await notificationsService.markAllRead();
      if (res.success) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        alert('All notifications marked as read.');
      }
    } catch (err) {
      console.error(err);
    }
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
        subtitle="Manage assigned checklists, document review alerts, and land registry responses."
        actions={
          unreadCount > 0 && (
            <button className={styles.markAllBtn} onClick={handleMarkAllRead}>
              Mark all read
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
              {['all', 'assignments', 'documents', 'registry', 'disputes', 'deadlines'].map(cat => (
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
              title="No alerts logged"
              description="No active notifications match the criteria."
            />
          ) : (
            <NotificationList
              notifications={filteredNotifications}
              onMarkRead={handleMarkRead}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default LawyerNotifications;
