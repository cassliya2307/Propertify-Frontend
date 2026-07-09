/**
 * PortalTopBar — shared topbar shell used by every role portal.
 *
 * Props:
 *  onToggleSidebar   {Function}  desktop sidebar toggle
 *  onToggleMobileMenu{Function}  mobile menu toggle
 *  roleLabel         {string}    e.g. "Buyer"
 */
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './PortalTopBar.module.css';

const HamburgerIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="6"  x2="21" y2="6"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const BellIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);

function PortalTopBar({ onToggleSidebar, onToggleMobileMenu, roleLabel }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifCount]   = useState(0); // wired in Phase 3+
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = (name = '') =>
    name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'U';

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        {/* Mobile menu */}
        <button
          className={styles.menuBtn}
          onClick={onToggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <HamburgerIcon />
        </button>

        {/* Desktop sidebar toggle */}
        <button
          className={styles.toggleBtn}
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <HamburgerIcon />
        </button>
      </div>

      <div className={styles.right}>
        {/* Date */}
        <span className={styles.date}>{today}</span>

        {/* Notifications */}
        <button className={styles.iconBtn} aria-label="Notifications">
          <BellIcon />
          {notifCount > 0 && (
            <span className={styles.notificationBadge}>{notifCount}</span>
          )}
        </button>

        {/* User menu */}
        <div className={styles.dropdown} ref={dropdownRef}>
          <button
            className={styles.userBtn}
            onClick={() => setShowUserMenu(v => !v)}
            aria-label="User menu"
            aria-expanded={showUserMenu}
          >
            <div className={styles.avatar} aria-hidden="true">
              {initials(user?.name)}
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user?.name || roleLabel}</span>
              <span className={styles.userRole}>{roleLabel}</span>
            </div>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>

          {showUserMenu && (
            <div className={styles.dropdownMenu} role="menu">
              <button className={styles.dropdownItem} role="menuitem">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Profile
              </button>
              <div className={styles.dropdownDivider} />
              <button
                className={styles.dropdownItem}
                role="menuitem"
                onClick={handleLogout}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default PortalTopBar;
