/**
 * PortalSidebar — shared sidebar shell used by every role portal.
 *
 * Props:
 *  collapsed    {boolean}   desktop collapsed state
 *  mobileOpen   {boolean}   mobile drawer open state
 *  onClose      {Function}  close mobile drawer
 *  portalLabel  {string}    e.g. "Buyer Portal"
 *  navGroups    {Array}     nav group config — see portal-specific layouts
 *  basePath     {string}    root path, e.g. "/buyer" — used for exact-match logic
 */
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './PortalSidebar.module.css';

const BrandIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
    <path
      d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M8.5 12l2.5 2.5L15.5 9"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

function PortalSidebar({ collapsed, mobileOpen, onClose, portalLabel, navGroups, basePath }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { logout, profileType } = useAuth();

  const handleWorkspaceSwitch = (e) => {
    const ws = e.target.value;
    localStorage.setItem('lastWorkspace', `/${ws}`);
    navigate(`/${ws}`);
  };

  const handleMobileWorkspaceSwitch = () => {
    const ws = basePath.startsWith('/buyer') ? 'seller' : 'buyer';
    localStorage.setItem('lastWorkspace', `/${ws}`);
    navigate(`/${ws}`);
  };

  const handleNav = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Exact match for root portal path; prefix match for sub-paths
  const isActive = (path) => {
    if (path === basePath || path === `${basePath}/`) {
      return location.pathname === basePath || location.pathname === `${basePath}/`;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className={`${styles.overlay} ${mobileOpen ? styles.visible : ''}`}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          styles.sidebar,
          collapsed  ? styles.collapsed  : '',
          mobileOpen ? styles.mobileOpen : '',
        ].join(' ')}
        aria-label={`${portalLabel} navigation`}
      >
        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandIcon} aria-hidden="true">
            <BrandIcon />
          </div>
          {!collapsed && (
            <div className={styles.brandText}>
              <span className={styles.brandName}>PROPERTIFY</span>
              <span className={styles.brandRole}>{portalLabel}</span>
            </div>
          )}
        </div>

        {/* Workspace Switcher */}
        {profileType === 'BOTH' && (
          <div className={styles.workspaceSwitcher}>
            {!collapsed ? (
              <select
                value={basePath.startsWith('/buyer') ? 'buyer' : 'seller'}
                onChange={handleWorkspaceSwitch}
                className={styles.workspaceSelect}
                aria-label="Switch Workspace"
              >
                <option value="buyer">Buyer Workspace</option>
                <option value="seller">Seller Workspace</option>
              </select>
            ) : (
              <button
                className={styles.workspaceIconBtn}
                onClick={handleMobileWorkspaceSwitch}
                title="Switch Workspace"
                aria-label="Switch Workspace"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Nav */}
        <nav className={styles.nav}>
          {navGroups.map((group) => (
            <div key={group.label} className={styles.navGroup}>
              {!collapsed && (
                <span className={styles.groupLabel}>{group.label}</span>
              )}
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className={[styles.navItem, isActive(item.path) ? styles.active : ''].join(' ')}
                  onClick={() => handleNav(item.path)}
                  title={collapsed ? item.label : undefined}
                  aria-current={isActive(item.path) ? 'page' : undefined}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  {!collapsed && (
                    <span className={styles.navLabel}>{item.label}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span
                      className={[
                        styles.badge,
                        item.badgeType === 'alert' ? styles.badgeAlert : styles.badgeNeutral,
                      ].join(' ')}
                    >
                      {item.badge}
                    </span>
                  )}
                  {collapsed && item.badge && item.badgeType === 'alert' && (
                    <span className={styles.badgeDot} aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div className={styles.footer}>
          <button
            className={styles.logoutBtn}
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <span className={styles.navIcon}><LogoutIcon /></span>
            {!collapsed && <span className={styles.navLabel}>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default PortalSidebar;
