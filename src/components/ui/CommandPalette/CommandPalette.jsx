import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './CommandPalette.module.css';

const ALL_COMMANDS = [
  // Navigation
  { id: 'nav-buyer',        label: 'Buyer Dashboard',          path: '/buyer',                    section: 'Navigation', icon: '🏠', shortcut: null },
  { id: 'nav-browse',       label: 'Browse Properties',         path: '/buyer/properties',          section: 'Navigation', icon: '🔍', shortcut: null },
  { id: 'nav-seller',       label: 'Seller Dashboard',          path: '/seller',                    section: 'Navigation', icon: '🏢', shortcut: null },
  { id: 'nav-listings',     label: 'My Listings',               path: '/seller/properties',         section: 'Navigation', icon: '📋', shortcut: null },
  { id: 'nav-officer',      label: 'Verification Officer',      path: '/officer',                   section: 'Navigation', icon: '🔒', shortcut: null },
  { id: 'nav-inspector',    label: 'Inspector Dashboard',       path: '/inspector',                 section: 'Navigation', icon: '🔎', shortcut: null },
  { id: 'nav-lawyer',       label: 'Lawyer Dashboard',          path: '/lawyer',                    section: 'Navigation', icon: '⚖️',  shortcut: null },
  { id: 'nav-registry',     label: 'Registry Dashboard',        path: '/registry',                  section: 'Navigation', icon: '🏛️',  shortcut: null },
  { id: 'nav-queue',        label: 'Registry Queue',            path: '/registry/queue',            section: 'Navigation', icon: '📋', shortcut: null },
  { id: 'nav-admin',        label: 'Admin Dashboard',           path: '/admin',                     section: 'Navigation', icon: '⚙️',  shortcut: null },
  // Quick Actions
  { id: 'act-add',          label: 'Add New Property',          path: '/seller/add-property',       section: 'Quick Actions', icon: '➕', shortcut: null },
  { id: 'act-cert',         label: 'Issue Certificate',         path: '/registry/certificates',     section: 'Quick Actions', icon: '📜', shortcut: null },
  { id: 'act-transfer',     label: 'Review Transfer',           path: '/registry/transfers',        section: 'Quick Actions', icon: '🔄', shortcut: null },
  { id: 'act-docs',         label: 'View Documents',            path: '/buyer/documents',           section: 'Quick Actions', icon: '📁', shortcut: null },
  { id: 'act-reports',      label: 'Generate Reports',          path: '/registry/reports',          section: 'Quick Actions', icon: '📊', shortcut: null },
  { id: 'act-audit',        label: 'Audit Logs',                path: '/registry/audit-logs',       section: 'Quick Actions', icon: '🔍', shortcut: null },
  // Settings
  { id: 'set-profile',      label: 'My Profile / Settings',     path: '/buyer/settings',            section: 'Settings', icon: '👤', shortcut: null },
  { id: 'set-notifications',label: 'Notifications',             path: '/buyer/notifications',       section: 'Settings', icon: '🔔', shortcut: null },
  { id: 'set-messages',     label: 'Messages',                  path: '/buyer/messages',            section: 'Settings', icon: '💬', shortcut: null },
];

function fuzzyFilter(items, query) {
  if (!query.trim()) return items;
  const q = query.toLowerCase();
  return items.filter(item =>
    item.label.toLowerCase().includes(q) ||
    item.section.toLowerCase().includes(q)
  );
}

function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const k = item[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery]   = useState('');
  const [focusIdx, setFocusIdx] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const open  = useCallback(() => { setIsOpen(true); setQuery(''); setFocusIdx(0); }, []);
  const close = useCallback(() => setIsOpen(false), []);

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(o => !o);
        setQuery('');
        setFocusIdx(0);
      }
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [close]);

  // Custom event
  useEffect(() => {
    const handler = () => open();
    window.addEventListener('open-command-palette', handler);
    return () => window.removeEventListener('open-command-palette', handler);
  }, [open]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  const filtered = fuzzyFilter(ALL_COMMANDS, query);
  const grouped  = groupBy(filtered, 'section');
  const sections = Object.keys(grouped);
  const flatList = sections.flatMap(s => grouped[s]);

  const handleSelect = (item) => {
    navigate(item.path);
    close();
    // save to recent
    try {
      const recent = JSON.parse(localStorage.getItem('propertyify_recent_pages') || '[]');
      const next = [{ label: item.label, path: item.path }, ...recent.filter(r => r.path !== item.path)].slice(0, 5);
      localStorage.setItem('propertyify_recent_pages', JSON.stringify(next));
    } catch {}
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusIdx(i => Math.min(i + 1, flatList.length - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setFocusIdx(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && flatList[focusIdx]) handleSelect(flatList[focusIdx]);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={close} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className={styles.palette} onClick={e => e.stopPropagation()}>
        {/* Input */}
        <div className={styles.inputRow}>
          <span className={styles.promptIcon} aria-hidden="true">&gt;</span>
          <input
            ref={inputRef}
            className={styles.input}
            value={query}
            onChange={e => { setQuery(e.target.value); setFocusIdx(0); }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            aria-label="Command palette search"
            autoComplete="off"
            spellCheck="false"
          />
          <kbd className={styles.kbdEsc}>ESC</kbd>
        </div>

        {/* Results */}
        <div className={styles.list} role="listbox">
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#94a3b8" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <p>No commands match &ldquo;{query}&rdquo;</p>
            </div>
          ) : (
            sections.map(section => (
              <div key={section}>
                <div className={styles.sectionLabel}>{section}</div>
                {grouped[section].map(item => {
                  const globalIdx = flatList.indexOf(item);
                  return (
                    <button
                      key={item.id}
                      className={`${styles.item} ${focusIdx === globalIdx ? styles.itemFocused : ''}`}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setFocusIdx(globalIdx)}
                      role="option"
                      aria-selected={focusIdx === globalIdx}
                    >
                      <span className={styles.itemIcon} aria-hidden="true">{item.icon}</span>
                      <span className={styles.itemLabel}>{item.label}</span>
                      <span className={styles.itemPath}>{item.path}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <span><kbd className={styles.footerKbd}>↑↓</kbd> Navigate</span>
          <span><kbd className={styles.footerKbd}>↵</kbd> Open</span>
          <span><kbd className={styles.footerKbd}>ESC</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}
