/**
 * PortalLayout — generic layout shell consumed by every role portal.
 *
 * Usage (from a portal-specific layout):
 *
 *   import PortalLayout from '../shared/PortalLayout.jsx';
 *   import { navGroups } from './buyerNav.js';
 *
 *   export default function BuyerLayout() {
 *     return (
 *       <PortalLayout
 *         portalLabel="Buyer Portal"
 *         roleLabel="Buyer"
 *         basePath="/buyer"
 *         navGroups={navGroups}
 *       />
 *     );
 *   }
 */
import { useState } from 'react';
import { Outlet }   from 'react-router-dom';
import PortalSidebar from './PortalSidebar.jsx';
import PortalTopBar  from './PortalTopBar.jsx';
import styles        from './PortalLayout.module.css';

function PortalLayout({ portalLabel, roleLabel, basePath, navGroups }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen,   setMobileMenuOpen]   = useState(false);

  return (
    <div className={styles.layout}>
      <PortalSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        portalLabel={portalLabel}
        navGroups={navGroups}
        basePath={basePath}
      />
      <div className={`${styles.mainWrapper} ${sidebarCollapsed ? styles.expanded : ''}`}>
        <PortalTopBar
          onToggleSidebar={() => setSidebarCollapsed(v => !v)}
          onToggleMobileMenu={() => setMobileMenuOpen(v => !v)}
          roleLabel={roleLabel}
        />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PortalLayout;
