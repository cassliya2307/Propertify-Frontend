import { useTheme } from '../contexts/ThemeContext.jsx';
import PortalProfileMenu from './PortalProfileMenu.jsx';
import PortalNotificationCenter from './PortalNotificationCenter.jsx';
import styles from './PortalTopbar.module.css';

const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

const SystemIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
  </svg>
);

const THEME_CYCLE = ['light', 'dark', 'system'];
const THEME_ICONS = { light: <SunIcon />, dark: <MoonIcon />, system: <SystemIcon /> };
const THEME_LABELS = { light: 'Switch to dark mode', dark: 'Switch to system theme', system: 'Switch to light mode' };

function ThemeToggleBtn() {
  const { theme, setTheme } = useTheme();
  const cycle = () => setTheme(THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length]);
  return (
    <button
      className={styles.iconBtn}
      onClick={cycle}
      title={THEME_LABELS[theme]}
      aria-label={THEME_LABELS[theme]}
    >
      {THEME_ICONS[theme]}
    </button>
  );
}

function PortalTopbar({
  onToggleSidebar,
  onToggleMobileMenu,
  sidebarCollapsed,
  role = 'Member Portal'
}) {
  const currentDate = new Date().toLocaleDateString('en-GB', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
  });

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  return (
    <header className={styles.topbar} role="banner">
      {/* Left side */}
      <div className={styles.left}>
        <button
          className={`${styles.toggleBtn} ${styles.desktopToggle}`}
          onClick={onToggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title="Toggle sidebar"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <button
          className={`${styles.toggleBtn} ${styles.mobileToggle}`}
          onClick={onToggleMobileMenu}
          aria-label="Open navigation menu"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <div className={styles.meta}>
          <span className={styles.date}>{currentDate}</span>
          <span className={styles.roleLabel}>{role} Portal</span>
        </div>
      </div>

      {/* Right side */}
      <div className={styles.right}>
        {/* Search / Command Palette trigger */}
        <button
          className={styles.searchTrigger}
          onClick={openCommandPalette}
          aria-label="Open command palette"
          title="Search or press Ctrl+K"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <span className={styles.searchText}>Search...</span>
          <kbd className={styles.kbdHint}>Ctrl K</kbd>
        </button>

        {/* Theme toggle */}
        <ThemeToggleBtn />

        {/* Notifications */}
        <PortalNotificationCenter />

        <div className={styles.divider} aria-hidden="true" />

        {/* Profile */}
        <PortalProfileMenu currentRole={role} />
      </div>
    </header>
  );
}

export default PortalTopbar;
