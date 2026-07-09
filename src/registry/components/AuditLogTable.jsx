// AuditLogTable.jsx — PROPERTYIFY Land Registry Portal
import React, { useMemo, useState } from 'react';
import styles from './AuditLogTable.module.css';

/* ─── SVG Icons ──────────────────────────────────────────────────────────── */
const IconDownload = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/**
 * Maps an action string to its CSS class.
 */
const ACTION_CLASS_MAP = {
  create:  styles.create,
  update:  styles.update,
  delete:  styles.delete,
  approve: styles.approve,
  reject:  styles.reject,
  view:    styles.view,
  export:  styles.export,
};

/**
 * Returns the CSS class for a given action type (case-insensitive).
 */
const getActionClass = (action = '') => {
  const key = action.toLowerCase();
  return ACTION_CLASS_MAP[key] ?? styles.view;
};

/**
 * Formats an ISO timestamp string to a human-readable date + time.
 */
const formatTimestamp = (ts) => {
  if (!ts) return 'N/A';
  try {
    const d = new Date(ts);
    const date = d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const time = d.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${date}, ${time}`;
  } catch {
    return ts;
  }
};

/**
 * Truncates a string to a maximum length, appending "…" if needed.
 */
const truncate = (str, max = 40) => {
  if (!str) return null;
  return str.length > max ? str.slice(0, max) + '…' : str;
};

/* ─── Table Column Definitions ───────────────────────────────────────────── */
const COLUMNS = [
  { key: '#',           label: '#' },
  { key: 'officer',    label: 'Officer' },
  { key: 'action',     label: 'Action' },
  { key: 'property',   label: 'Property' },
  { key: 'category',   label: 'Category' },
  { key: 'prevValue',  label: 'Previous Value' },
  { key: 'newValue',   label: 'New Value' },
  { key: 'timestamp',  label: 'Timestamp' },
];

/* ─── Empty State ────────────────────────────────────────────────────────── */
const EmptyState = () => (
  <tr>
    <td colSpan={COLUMNS.length} className={styles.emptyState} role="cell">
      No audit log entries found.
    </td>
  </tr>
);

/* ─── Component ──────────────────────────────────────────────────────────── */

/**
 * AuditLogTable
 *
 * Renders a full-featured audit log table for Land Registry actions with
 * color-coded action types, scrollable layout, and an export button (UI only).
 *
 * @param {{ logs: Array<{
 *   id: string,
 *   officer: string | { name: string, role: string },
 *   action: string,
 *   property: string,
 *   timestamp: string,
 *   prevValue: string,
 *   newValue: string,
 *   category: string
 * }> }} props
 */
const AuditLogTable = ({ logs = [] }) => {
  const [exported, setExported] = useState(false);

  /* UI-only export handler */
  const handleExport = () => {
    setExported(true);
    setTimeout(() => setExported(false), 2000);
    console.log('Export audit log:', logs);
  };

  /* Pre-process logs to guarantee row stability */
  const rows = useMemo(
    () =>
      logs.map((log, index) => ({
        ...log,
        _index: index + 1,
        _officerName:
          typeof log.officer === 'object'
            ? log.officer?.name ?? 'Unknown'
            : log.officer ?? 'Unknown',
        _officerRole:
          typeof log.officer === 'object' ? log.officer?.role ?? '' : '',
      })),
    [logs]
  );

  return (
    <div className={styles.tableWrapper} role="region" aria-label="Audit Log Table">
      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className={styles.toolbar}>
        <div>
          <p className={styles.toolbarTitle}>Audit Log</p>
          <p className={styles.toolbarSub}>
            {rows.length} {rows.length === 1 ? 'entry' : 'entries'} recorded
          </p>
        </div>

        <button
          type="button"
          className={styles.exportBtn}
          onClick={handleExport}
          aria-label="Export audit log"
        >
          <IconDownload />
          {exported ? 'Exported!' : 'Export CSV'}
        </button>
      </div>

      {/* ── Scrollable Table ─────────────────────────────────────────────── */}
      <div className={styles.scrollContainer}>
        <table className={styles.table} aria-label="Audit log entries">
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th key={col.key} className={styles.th} scope="col">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <EmptyState />
            ) : (
              rows.map((row) => (
                <tr key={row.id ?? row._index}>
                  {/* # */}
                  <td className={styles.td}>{row._index}</td>

                  {/* Officer */}
                  <td className={styles.td}>
                    <span className={styles.officerName}>{row._officerName}</span>
                    {row._officerRole && (
                      <>
                        <br />
                        <span className={styles.officerRole}>{row._officerRole}</span>
                      </>
                    )}
                  </td>

                  {/* Action */}
                  <td className={styles.td}>
                    <span
                      className={`${styles.actionTag} ${getActionClass(row.action)}`}
                      aria-label={`Action: ${row.action}`}
                    >
                      {row.action}
                    </span>
                  </td>

                  {/* Property */}
                  <td className={styles.td}>
                    <span className={styles.propCell} title={row.property}>
                      {truncate(row.property, 36)}
                    </span>
                  </td>

                  {/* Category */}
                  <td className={styles.td}>
                    <span className={styles.categoryTag}>{row.category ?? '—'}</span>
                  </td>

                  {/* Previous Value */}
                  <td className={styles.td}>
                    {row.prevValue ? (
                      <span className={styles.valueChange} title={row.prevValue}>
                        {truncate(row.prevValue, 35)}
                      </span>
                    ) : (
                      <span className={styles.valueEmpty}>—</span>
                    )}
                  </td>

                  {/* New Value */}
                  <td className={styles.td}>
                    {row.newValue ? (
                      <span className={styles.valueChange} title={row.newValue}>
                        {truncate(row.newValue, 35)}
                      </span>
                    ) : (
                      <span className={styles.valueEmpty}>—</span>
                    )}
                  </td>

                  {/* Timestamp */}
                  <td className={styles.td}>
                    <span className={styles.timestamp}>
                      {formatTimestamp(row.timestamp)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer: row count ───────────────────────────────────────────── */}
      {rows.length > 0 && (
        <div className={styles.footer}>
          <p className={styles.footerCount}>
            Showing <strong>{rows.length}</strong>{' '}
            {rows.length === 1 ? 'log entry' : 'log entries'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AuditLogTable;
