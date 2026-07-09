import { useState } from 'react';
import styles from './ScheduleCalendar.module.css';

const VIEW_TYPES = ['Day', 'Week', 'Month'];
const STATUS_COLORS = {
  upcoming: '#2563eb',
  completed: '#10b981',
  missed: '#ef4444',
  cancelled: '#94a3b8'
};

export default function ScheduleCalendar({ schedules = [], onSelect }) {
  const [activeView, setActiveView] = useState('Month');
  const [search, setSearch] = useState('');

  const filtered = schedules.filter(s =>
    s.propertyName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <div className={styles.viewToggles}>
          {VIEW_TYPES.map(v => (
            <button
              key={v}
              className={`${styles.viewBtn} ${activeView === v ? styles.viewActive : ''}`}
              onClick={() => setActiveView(v)}
            >
              {v} View
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Search scheduled locations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {activeView === 'Month' ? (
        <div className={styles.calendarGrid}>
          {/* Calendar days mock */}
          {Array.from({ length: 31 }, (_, i) => {
            const day = i + 1;
            const items = filtered.filter(s => {
              const d = new Date(s.dateSubmitted || s.date || Date.now());
              return d.getDate() === day;
            });

            return (
              <div key={day} className={styles.cell}>
                <span className={styles.dayNum}>{day}</span>
                <div className={styles.events}>
                  {items.map(it => (
                    <div
                      key={it.id}
                      className={styles.badge}
                      style={{ borderLeft: `3px solid ${STATUS_COLORS[it.visitStatus || 'upcoming']}` }}
                      onClick={() => onSelect && onSelect(it.id)}
                    >
                      {it.propertyName?.split(' ')[0]}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={styles.list}>
          {filtered.map(s => (
            <div
              key={s.id}
              className={styles.listItem}
              onClick={() => onSelect && onSelect(s.id)}
              style={{ borderLeft: `4px solid ${STATUS_COLORS[s.visitStatus || 'upcoming']}` }}
            >
              <div className={styles.listMeta}>
                <strong>{s.propertyName}</strong>
                <span>Scheduled: {s.time || '10:00 AM'} • Status: {s.visitStatus || 'upcoming'}</span>
              </div>
              <span className={styles.prioTag}>{s.priority || 'Medium'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
