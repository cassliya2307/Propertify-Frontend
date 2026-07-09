import React, { useState, useEffect, useMemo } from 'react';
import { verificationService } from '../services/index.js';
import AuditLogTable from './components/AuditLogTable.jsx';
import styles from './RegistryAuditLogs.module.css';

const CATEGORIES = ['All', 'Create', 'Update', 'Delete', 'Approve', 'Reject'];

const OFFICERS = [
  'All Officers',
  'Mrs. Chioma Eze',
  'Mr. Babatunde Lawal',
  'Engr. Samuel Dike',
  'Mr. Emeka Nwosu',
  'Miss Adaeze Onyeka',
];

const SAMPLE_LOGS = [
  {
    id: 1,
    action: 'Create',
    entity: 'Certificate',
    propertyName: 'Lekki Phase 1 Plot 45B',
    officer: 'Mrs. Chioma Eze',
    timestamp: '2026-07-08T08:32:15',
    description: 'New C of O certificate generated for Lekki Phase 1 Plot 45B',
    oldValue: null,
    newValue: 'CERT-LEKK-78234 | Status: Active',
    ip: '197.211.54.22',
    sessionId: 'SES-00124',
  },
  {
    id: 2,
    action: 'Approve',
    entity: 'Verification',
    propertyName: 'Victoria Island Commercial Complex',
    officer: 'Mr. Babatunde Lawal',
    timestamp: '2026-07-08T08:15:00',
    description: 'Ownership validation approved after legal review',
    oldValue: 'Status: Pending',
    newValue: 'Status: Approved',
    ip: '197.211.54.30',
    sessionId: 'SES-00123',
  },
  {
    id: 3,
    action: 'Update',
    entity: 'Property',
    propertyName: 'Ikoyi Residential Estate Block C',
    officer: 'Mr. Emeka Nwosu',
    timestamp: '2026-07-07T16:44:20',
    description: 'Property boundary coordinates updated after survey correction',
    oldValue: 'Area: 440 sqm | Coordinates: 6.4550, 3.4319',
    newValue: 'Area: 450 sqm | Coordinates: 6.4552, 3.4321',
    ip: '102.89.45.11',
    sessionId: 'SES-00119',
  },
  {
    id: 4,
    action: 'Reject',
    entity: 'Application',
    propertyName: 'Abuja FCT Maitama Plot 12',
    officer: 'Miss Adaeze Onyeka',
    timestamp: '2026-07-07T14:20:05',
    description: 'Title transfer application rejected due to incomplete documentation',
    oldValue: 'Status: Under Review',
    newValue: 'Status: Rejected | Reason: Missing Survey Plan',
    ip: '41.58.123.9',
    sessionId: 'SES-00118',
  },
  {
    id: 5,
    action: 'Delete',
    entity: 'Document',
    propertyName: 'Port Harcourt GRA Phase 2',
    officer: 'Engr. Samuel Dike',
    timestamp: '2026-07-07T11:05:33',
    description: 'Duplicate survey document removed from property record',
    oldValue: 'Document: survey_duplicate_v1.pdf',
    newValue: null,
    ip: '197.211.60.4',
    sessionId: 'SES-00115',
  },
  {
    id: 6,
    action: 'Create',
    entity: 'User',
    propertyName: 'N/A',
    officer: 'Mrs. Chioma Eze',
    timestamp: '2026-07-06T09:00:12',
    description: 'New verification officer account created for FCT office',
    oldValue: null,
    newValue: 'User: Aisha Musa | Role: Verification Officer | Office: FCT',
    ip: '197.211.54.22',
    sessionId: 'SES-00110',
  },
  {
    id: 7,
    action: 'Update',
    entity: 'Trust Score',
    propertyName: 'Kano Industrial Estate Lot 7',
    officer: 'Mr. Emeka Nwosu',
    timestamp: '2026-07-06T13:30:45',
    description: 'Trust score manually adjusted after dispute resolution',
    oldValue: 'Trust Score: 48',
    newValue: 'Trust Score: 72 | Notes: Dispute resolved, documents verified',
    ip: '102.89.45.11',
    sessionId: 'SES-00112',
  },
  {
    id: 8,
    action: 'Approve',
    entity: 'Certificate',
    propertyName: 'Enugu GRA Phase 1 Plot 7',
    officer: 'Mr. Babatunde Lawal',
    timestamp: '2026-07-05T17:11:00',
    description: 'Digital title certificate approved and issued',
    oldValue: 'Status: Awaiting Approval',
    newValue: 'Status: Issued | CERT-ENUG-44320',
    ip: '197.211.54.30',
    sessionId: 'SES-00108',
  },
  {
    id: 9,
    action: 'Reject',
    entity: 'Payment',
    propertyName: 'Onitsha Industrial Area Plot 3',
    officer: 'Miss Adaeze Onyeka',
    timestamp: '2026-07-05T10:22:44',
    description: 'Payment verification rejected — bank confirmation mismatch',
    oldValue: 'Payment Status: Submitted',
    newValue: 'Payment Status: Rejected | Reason: Bank ref mismatch',
    ip: '41.58.123.9',
    sessionId: 'SES-00107',
  },
  {
    id: 10,
    action: 'Create',
    entity: 'Report',
    propertyName: 'N/A',
    officer: 'Mrs. Chioma Eze',
    timestamp: '2026-07-04T08:00:00',
    description: 'Monthly registry summary report generated for June 2026',
    oldValue: null,
    newValue: 'Report: June 2026 Summary | Format: PDF | Size: 2.4 MB',
    ip: '197.211.54.22',
    sessionId: 'SES-00100',
  },
];

const ITEMS_PER_PAGE = 5;

export default function RegistryAuditLogs() {
  const [logs] = useState(SAMPLE_LOGS);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [officer, setOfficer] = useState('All Officers');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    verificationService.list().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      const matchSearch =
        !search ||
        log.propertyName.toLowerCase().includes(search.toLowerCase()) ||
        log.officer.toLowerCase().includes(search.toLowerCase()) ||
        log.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === 'All' || log.action === category;
      const matchOfficer = officer === 'All Officers' || log.officer === officer;
      const logTs = new Date(log.timestamp).getTime();
      const matchFrom = !dateFrom || logTs >= new Date(dateFrom).getTime();
      const matchTo = !dateTo || logTs <= new Date(dateTo + 'T23:59:59').getTime();
      return matchSearch && matchCat && matchOfficer && matchFrom && matchTo;
    });
  }, [logs, search, category, officer, dateFrom, dateTo]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleExport = () => {
    const headers = ['ID', 'Action', 'Entity', 'Property', 'Officer', 'Timestamp', 'Description', 'Old Value', 'New Value', 'IP'];
    const rows = filtered.map((l) => [
      l.id, l.action, l.entity, l.propertyName, l.officer, l.timestamp,
      `"${l.description}"`, `"${l.oldValue || ''}"`, `"${l.newValue || ''}"`, l.ip,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const today = new Date().toISOString().split('T')[0];
  const todayLogs = logs.filter((l) => l.timestamp.startsWith(today)).length;
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weekLogs = logs.filter((l) => new Date(l.timestamp) >= weekStart).length;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Audit Logs</h1>
        <p className={styles.subtitle}>Government Security Audit System — All registry actions are logged and monitored</p>
      </div>

      {/* Stats Badges */}
      <div className={styles.statsBadges}>
        <span className={styles.badge}>
          <span className={styles.badgeNum}>{logs.length}</span> Total Logs
        </span>
        <span className={`${styles.badge} ${styles.badgeBlue}`}>
          <span className={styles.badgeNum}>{todayLogs}</span> Today
        </span>
        <span className={`${styles.badge} ${styles.badgeGreen}`}>
          <span className={styles.badgeNum}>{weekLogs}</span> This Week
        </span>
      </div>

      {/* Filter Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.filterGroup}>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="🔍  Search logs..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Category</label>
          <select
            className={styles.select}
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Officer</label>
          <select
            className={styles.select}
            value={officer}
            onChange={(e) => { setOfficer(e.target.value); setPage(1); }}
          >
            {OFFICERS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>From</label>
          <input
            type="date"
            className={styles.dateInput}
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>To</label>
          <input
            type="date"
            className={styles.dateInput}
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
          />
        </div>
        <button className={styles.exportBtn} onClick={handleExport}>
          ↓ Export CSV
        </button>
      </div>

      {/* Result Count */}
      <p className={styles.resultCount}>
        Showing <strong>{paginated.length}</strong> of <strong>{filtered.length}</strong> log entries
      </p>

      {/* Table */}
      {loading ? (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading audit logs...</p>
        </div>
      ) : (
        <AuditLogTable logs={paginated} />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Previous
          </button>
          <div className={styles.pageNumbers}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                className={`${styles.pageNum} ${page === n ? styles.activePage : ''}`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            className={styles.pageBtn}
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
