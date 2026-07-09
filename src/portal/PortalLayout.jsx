import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import PortalSidebar from './PortalSidebar.jsx';
import PortalTopbar from './PortalTopbar.jsx';
import PortalBreadcrumb from './PortalBreadcrumb.jsx';
import PortalFooter from './PortalFooter.jsx';
import PortalQuickActions from './PortalQuickActions.jsx';
import CommandPalette from '../components/ui/CommandPalette/CommandPalette.jsx';
import styles from './PortalLayout.module.css';

function PortalLayout({
  navItems = [],
  role = 'Portal',
  quickActions = []
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleSidebar = () => setSidebarCollapsed(prev => !prev);
  const toggleMobileMenu = () => setMobileMenuOpen(prev => !prev);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handler = () => { if (window.innerWidth > 768) setMobileMenuOpen(false); };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  return (
    <div className={styles.layout}>
      {/* Sidebar navigation */}
      <PortalSidebar
        navItems={navItems}
        role={role}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main wrapper body */}
      <div className={`${styles.mainWrapper} ${sidebarCollapsed ? styles.expanded : ''}`}>
        <PortalTopbar
          onToggleSidebar={toggleSidebar}
          onToggleMobileMenu={toggleMobileMenu}
          sidebarCollapsed={sidebarCollapsed}
          role={role}
        />

        <main className={styles.content} id="main-content">
          <PortalBreadcrumb />
          <Outlet />
        </main>

        <PortalFooter />
      </div>

      {/* Floating Quick Action Panel */}
      <PortalQuickActions actions={quickActions} />

      {/* Global Command Palette — Ctrl+K */}
      <CommandPalette />
    </div>
  );
}

export default PortalLayout;
