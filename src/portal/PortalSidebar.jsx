import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from './PortalSidebar.module.css';

function PortalSidebar({
  navItems = [],
  role = 'Portal',
  collapsed = false,
  mobileOpen = false,
  onClose
}) {
  const [expandedMenus, setExpandedMenus] = useState({});
  const location = useLocation();

  const toggleSubmenu = (key) => {
    setExpandedMenus(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const isGroupActive = (submenuItems) => {
    return submenuItems?.some(item => location.pathname === item.path);
  };

  const sidebarContent = (
    <div className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* Branding */}
      <div className={styles.branding}>
        <div className={styles.logoBox}>P</div>
        {!collapsed && (
          <div className={styles.logoText}>
            <strong>PROPERTYIFY</strong>
            <span>{role.toUpperCase()}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {navItems.map((item, idx) => {
          const hasSubmenu = item.submenu && item.submenu.length > 0;
          const isExpanded = expandedMenus[item.label];
          const isSubActive = hasSubmenu && isGroupActive(item.submenu);

          if (hasSubmenu) {
            return (
              <div key={idx} className={styles.menuGroup}>
                <button
                  className={`${styles.menuBtn} ${isSubActive ? styles.menuBtnActive : ''}`}
                  onClick={() => toggleSubmenu(item.label)}
                >
                  <span className={styles.itemLeft}>
                    {item.icon && <span className={styles.icon}>{item.icon}</span>}
                    {!collapsed && <span>{item.label}</span>}
                  </span>
                  {!collapsed && (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" className={`${styles.arrow} ${isExpanded ? styles.arrowRotated : ''}`}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  )}
                </button>

                {isExpanded && !collapsed && (
                  <div className={styles.submenu}>
                    {item.submenu.map((sub, sidx) => (
                      <NavLink
                        key={sidx}
                        to={sub.path}
                        className={({ isActive }) => `${styles.subLink} ${isActive ? styles.subActive : ''}`}
                        onClick={onClose}
                      >
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={idx}
              to={item.path}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
              onClick={onClose}
            >
              <span className={styles.itemLeft}>
                {item.icon && <span className={styles.icon}>{item.icon}</span>}
                {!collapsed && <span>{item.label}</span>}
              </span>
              {!collapsed && item.badge && (
                <span className={styles.badge}>{item.badge}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop view */}
      <div className={styles.desktopWrapper}>{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className={styles.mobileOverlay} onClick={onClose}>
          <div className={styles.mobileDrawer} onClick={e => e.stopPropagation()}>
            <div className={styles.mobileHeader}>
              <button className={styles.closeBtn} onClick={onClose} aria-label="Close menu">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

export default PortalSidebar;
