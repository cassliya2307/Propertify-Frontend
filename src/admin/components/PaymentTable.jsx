import { useState, useMemo } from 'react';
import PaymentRow from './PaymentRow.jsx';
import styles from './PaymentTable.module.css';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

const COLUMNS = [
  { key: 'id',          label: 'Transaction ID',  sortable: true },
  { key: 'property',    label: 'Property Asset',  sortable: false },
  { key: 'buyer',       label: 'Buyer Account',   sortable: true },
  { key: 'seller',      label: 'Seller Account',  sortable: false },
  { key: 'type',        label: 'Payment Type',    sortable: true },
  { key: 'amount',      label: 'Amount (NGN)',    sortable: true },
  { key: 'method',      label: 'Method',          sortable: true },
  { key: 'status',      label: 'Status',          sortable: true },
  { key: 'date',        label: 'Filing Date',     sortable: true },
  { key: 'actions',     label: 'Actions',          sortable: false },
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

function PaymentTable({
  payments,
  onView,
  onRefund,
  onUpdateStatus
}) {
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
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
    return [...payments].sort((a, b) => {
      let aVal = a[sortKey] ?? '';
      let bVal = b[sortKey] ?? '';
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (sortKey === 'amount') {
        aVal = Number(a.amount || 0);
        bVal = Number(b.amount || 0);
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [payments, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagePayments = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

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

  if (payments.length === 0) {
    return (
      <div className={styles.empty}>
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#E5E5E5" strokeWidth="1.5">
          <rect x="2" y="5" width="20" height="14" rx="2"/>
          <line x1="2" y1="10" x2="22" y2="10"/>
        </svg>
        <p className={styles.emptyTitle}>No transaction logs found</p>
        <p className={styles.emptyText}>Adjust filters or execute a new fee invoice settlement.</p>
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
            {pagePayments.map(p => (
              <PaymentRow
                key={p.id}
                payment={p}
                onView={onView}
                onRefund={onRefund}
                onUpdateStatus={onUpdateStatus}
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

export default PaymentTable;
