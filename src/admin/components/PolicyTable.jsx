import { useState, useMemo } from 'react';
import PolicyRow from './PolicyRow.jsx';
import styles from './PolicyTable.module.css';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

const COLUMNS = [
  { key: 'id',             label: 'Policy ID',        sortable: true },
  { key: 'property',       label: 'Property Asset',   sortable: false },
  { key: 'buyer',          label: 'Insured Owner',    sortable: true },
  { key: 'provider',       label: 'Provider Name',    sortable: true },
  { key: 'coverageAmount', label: 'Coverage (NGN)',   sortable: true },
  { key: 'premiumAmount',  label: 'Premium (NGN)',    sortable: true },
  { key: 'duration',       label: 'Filing Duration',  sortable: false },
  { key: 'status',         label: 'Status',           sortable: true },
  { key: 'actions',        label: 'Actions',          sortable: false },
];

function SortIcon({ direction }) {
  if (!direction) return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" style={{ opacity: 0.35 }}>
      <path d="M7 15l5 5 5-5M7 9l5-5 5 5"/>
    </svg>
  );
  return direction === 'asc' ? (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="18 15 12 9 6 15"/>
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}

function PolicyTable({
  policies,
  onView,
  onRenew,
  onCancel
}) {
  const [sortKey, setSortKey] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sorted = useMemo(() => {
    return [...policies].sort((a, b) => {
      let aVal = a[sortKey] ?? '';
      let bVal = b[sortKey] ?? '';
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (sortKey === 'coverageAmount' || sortKey === 'premiumAmount') {
        aVal = Number(a[sortKey] || 0);
        bVal = Number(b[sortKey] || 0);
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [policies, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagePolicies = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setPage(1);
  };

  const pageNumbers = useMemo(() => {
    const delta = 2;
    const range = [];
    for (let i = Math.max(2, safePage - delta); i <= Math.min(totalPages - 1, safePage + delta); i++) {
      range.push(i);
    }
    const pages = [1];
    if (range[0] > 2) pages.push('...');
    pages.push(...range);
    if (range[range.length - 1] < totalPages - 1) pages.push('...');
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  if (policies.length === 0) {
    return (
      <div className={styles.empty}>
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#E5E5E5" strokeWidth="1.5">
          <rect x="14" y="2" width="8" height="8" rx="1"/>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        </svg>
        <p className={styles.emptyTitle}>No insurance policy files found</p>
        <p className={styles.emptyText}>Adjust filters or issue a new property policy binder.</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              {COLUMNS.map(col => (
                <th key={col.key} className={styles.th}>
                  {col.sortable ? (
                    <button
                      className={`${styles.sortBtn} ${sortKey === col.key ? styles.sortActive : ''}`}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.label}
                      <SortIcon direction={sortKey === col.key ? sortDir : null} />
                    </button>
                  ) : (
                    <span>{col.label}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagePolicies.map(p => (
              <PolicyRow
                key={p.id}
                policy={p}
                onView={onView}
                onRenew={onRenew}
                onCancel={onCancel}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <div className={styles.pageSizeWrapper}>
          <span className={styles.pageSizeLabel}>Rows per page:</span>
          <select className={styles.pageSizeSelect} value={pageSize} onChange={handlePageSizeChange}>
            {PAGE_SIZE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className={styles.pageInfo}>
          {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sorted.length)} of {sorted.length}
        </div>

        <div className={styles.pageControls}>
          <button className={styles.pageBtn} onClick={() => setPage(1)} disabled={safePage === 1} title="First page">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/>
            </svg>
          </button>
          <button className={styles.pageBtn} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage === 1} title="Previous">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>

          {pageNumbers.map((p, i) =>
            p === '...' ? (
              <span key={`ellipsis-${i}`} className={styles.ellipsis}>…</span>
            ) : (
              <button
                key={p}
                className={`${styles.pageBtn} ${p === safePage ? styles.pageActive : ''}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            )
          )}

          <button className={styles.pageBtn} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={safePage === totalPages} title="Next">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
          <button className={styles.pageBtn} onClick={() => setPage(totalPages)} disabled={safePage === totalPages} title="Last page">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default PolicyTable;
