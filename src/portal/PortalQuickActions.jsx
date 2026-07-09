import { useState, useRef, useEffect } from 'react';
import styles from './PortalQuickActions.module.css';

function PortalQuickActions({ actions = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  if (actions.length === 0) return null;

  return (
    <div className={styles.wrapper} ref={panelRef}>
      {/* Floating Action Button */}
      <button
        className={`${styles.fab} ${isOpen ? styles.fabActive : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Quick Actions"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5">
          {isOpen ? (
            <path d="M18 6L6 18M6 6l12 12"/>
          ) : (
            <path d="M12 5v14M5 12h14"/>
          )}
        </svg>
      </button>

      {/* Shortcuts List panel */}
      {isOpen && (
        <div className={styles.panel} role="menu">
          <span className={styles.panelTitle}>Quick Actions</span>
          <div className={styles.actionsList}>
            {actions.map((act, idx) => (
              <button
                key={idx}
                className={styles.actionItem}
                onClick={() => {
                  act.onClick();
                  setIsOpen(false);
                }}
                role="menuitem"
              >
                {act.icon && <span className={styles.actionIcon}>{act.icon}</span>}
                <span>{act.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default PortalQuickActions;
