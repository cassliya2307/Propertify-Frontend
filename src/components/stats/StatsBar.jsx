import { stats } from '../../data/stats.js';
import styles from './StatsBar.module.css';

const icons = {
  home: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
      <path d="M3 11l9-7 9 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 9.5V20h14V9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
      <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 12l2.5 2.5L15.5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 20c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15 20c0-2.2 1.8-4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

function StatsBar() {
  return (
    <section className={styles.statsBar}>
      <div className={`container ${styles.statsBarGrid}`}>
        {stats.map((stat) => (
          <div className={styles.statsBarItem} key={stat.label}>
            <span className={styles.statsBarIcon} aria-hidden="true">
              {icons[stat.icon]}
            </span>
            <div>
              <span className={styles.statsBarValue}>{stat.value}</span>
              <span className={styles.statsBarLabel}>{stat.label}</span>
              <span className={styles.statsBarSublabel}>{stat.sublabel}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StatsBar;
