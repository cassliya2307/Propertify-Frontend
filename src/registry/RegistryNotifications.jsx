import React, { useState, useEffect } from 'react';
import { notificationsService } from '../services/index.js';
import styles from './RegistryNotifications.module.css';

const CATEGORIES = ['All', 'Approvals', 'Certificates', 'Transfers', 'Legal', 'System'];

const CATEGORY_ICONS = {
  Approvals:    { icon: '✅', color: '#16a34a', bg: '#dcfce7' },
  Certificates: { icon: '📜', color: '#2563eb', bg: '#dbeafe' },
  Transfers:    { icon: '🔄', color: '#7c3aed', bg: '#ede9fe' },
  Legal:        { icon: '⚖️', color: '#d97706', bg: '#fef3c7' },
  System:       { icon: '🔧', color: '#64748b', bg: '#f1f5f9' },
};

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

const BASE_TIME = new Date('2026-07-08T09:26:00');
const ago = (minutes) => new Date(BASE_TIME.getTime() - minutes * 60000).toISOString();

const SAMPLE_NOTIFICATIONS = [
  { id: 1,  category: 'Approvals',    title: 'Ownership Validation Approved',           description: 'Lekki Phase 3 Plot B ownership validation has been approved by Mrs. Chioma Eze.',             timestamp: ago(5),    read: false },
  { id: 2,  category: 'Certificates', title: 'New Certificate Generated',               description: 'C of O certificate CERT-LEKK-78234 has been issued for Adebayo Oluwaseun.',                  timestamp: ago(15),   read: false },
  { id: 3,  category: 'Transfers',    title: 'Title Transfer Request Received',         description: 'A new title transfer request has been submitted for Victoria Island Commercial Complex.',       timestamp: ago(45),   read: false },
  { id: 4,  category: 'Legal',        title: 'Legal Review Required',                   description: 'Power of Attorney documents for Zenith Properties Ltd. require urgent legal review.',         timestamp: ago(90),   read: false },
  { id: 5,  category: 'System',       title: 'Scheduled Maintenance Notice',            description: 'System maintenance is scheduled for Saturday 08 July 2026, 02:00–04:00 WAT.',                 timestamp: ago(120),  read: true  },
  { id: 6,  category: 'Approvals',    title: 'Inspection Report Approved',              description: 'Site inspection for Ikoyi Residential Estate Block D has been approved by Engr. Samuel Dike.',timestamp: ago(180),  read: true  },
  { id: 7,  category: 'Certificates', title: 'Certificate Expiry Alert',                description: 'Ikoyi Residential Estate Block C certificate CERT-IKOY-90112 expired on 08 July 2024.',      timestamp: ago(240),  read: false },
  { id: 8,  category: 'Transfers',    title: 'Transfer Deed Signed',                    description: 'Deed of Assignment for Port Harcourt GRA Phase 3 has been signed by all parties.',            timestamp: ago(300),  read: true  },
  { id: 9,  category: 'Legal',        title: 'Dispute Resolution Update',               description: 'Kano Industrial Estate Lot 7 ownership dispute has been resolved and trust score updated.',   timestamp: ago(720),  read: true  },
  { id: 10, category: 'Approvals',    title: 'Application Rejected',                    description: 'Abuja FCT Maitama Plot 12 title transfer application has been rejected — missing survey plan.',timestamp: ago(1440), read: true  },
  { id: 11, category: 'System',       title: 'New Officer Account Created',             description: 'Verification officer Aisha Musa has been granted access to the FCT registry office.',        timestamp: ago(2880), read: true  },
  { id: 12, category: 'Certificates', title: 'Monthly Registry Report Ready',           description: 'The June 2026 monthly summary report has been generated and is available for download.',     timestamp: ago(4320), read: true  },
];

export default function RegistryNotifications() {
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    notificationsService.list().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    const matchCat = activeCategory === 'All' || n.category === activeCategory;
    const matchSearch =
      !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleMarkRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Notifications</h1>
          {unreadCount > 0 && (
            <span className={styles.unreadCountBadge}>{unreadCount} unread</span>
          )}
        </div>
        <p className={styles.subtitle}>
          Stay updated on registry approvals, certificates, transfers and system alerts
        </p>
      </div>

      {/* Action Bar */}
      <div className={styles.actionBar}>
        {unreadCount > 0 && (
          <button className={styles.markReadBtn} onClick={handleMarkAllRead}>
            ✓ Mark All Read
          </button>
        )}
        <input
          className={styles.searchInput}
          type="text"
          placeholder="🔍  Search notifications..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category Tabs */}
      <div className={styles.tabs}>
        {CATEGORIES.map((cat) => {
          const count = notifications.filter((n) => !n.read && (cat === 'All' || n.category === cat)).length;
          return (
            <button
              key={cat}
              className={`${styles.tabBtn} ${activeCategory === cat ? styles.active : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
              {count > 0 && <span className={styles.tabBadge}>{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading notifications...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>🔔</span>
          <h3>No notifications</h3>
          <p>You're all caught up! No notifications match your filters.</p>
        </div>
      ) : (
        <ul className={styles.notifList}>
          {filtered.map((notif) => {
            const meta = CATEGORY_ICONS[notif.category] || CATEGORY_ICONS['System'];
            return (
              <li
                key={notif.id}
                className={`${styles.notifItem} ${!notif.read ? styles.unread : ''}`}
                onClick={() => handleMarkRead(notif.id)}
              >
                <div
                  className={styles.iconCircle}
                  style={{ background: meta.bg, color: meta.color }}
                >
                  {meta.icon}
                </div>
                <div className={styles.notifContent}>
                  <div className={styles.notifTitleRow}>
                    <span className={styles.notifTitle}>{notif.title}</span>
                    <div className={styles.notifMeta}>
                      <span className={styles.notifTime}>{timeAgo(notif.timestamp)}</span>
                      {!notif.read && <span className={styles.unreadDot}></span>}
                    </div>
                  </div>
                  <p className={styles.notifDesc}>{notif.description}</p>
                  <span
                    className={styles.notifCategory}
                    style={{ background: meta.bg, color: meta.color }}
                  >
                    {notif.category}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
