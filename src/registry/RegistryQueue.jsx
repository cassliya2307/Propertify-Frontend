import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { verificationService } from '../services/index.js';
import RegistryQueueTable from './components/RegistryQueueTable.jsx';
import styles from './RegistryQueue.module.css';

// ── Static sample data (fallback) ─────────────────────────────────────────────
const SAMPLE_QUEUE = [
  {
    id: 'LRG-2024-101', propertyName: 'Lekki Gardens Phase 2, Plot 44', address: 'Lekki, Lagos State',
    ownerName: 'Chief Babatunde Adewale', buyerName: 'Dr. Kemi Osuji', dateSubmitted: '2026-07-06',
    priority: 'High', status: 'Pending',
  },
  {
    id: 'LRG-2024-102', propertyName: 'Victoria Island Commercial Suite B', address: 'Victoria Island, Lagos',
    ownerName: 'Mrs. Grace Nwosu', buyerName: 'Apex Realty Ltd', dateSubmitted: '2026-07-06',
    priority: 'Urgent', status: 'In Review',
  },
  {
    id: 'LRG-2024-103', propertyName: 'Abuja FCT Block 7, Unit 12', address: 'Maitama, Abuja',
    ownerName: 'Alhaji Ibrahim Sule', buyerName: 'Barr. Emeka Obi', dateSubmitted: '2026-07-05',
    priority: 'Normal', status: 'Pending',
  },
  {
    id: 'LRG-2024-104', propertyName: 'Port Harcourt GRA Plot 22B', address: 'GRA Phase 3, PH',
    ownerName: 'Engr. Chioma Eze', buyerName: 'Mr. Tunde Balogun', dateSubmitted: '2026-07-05',
    priority: 'Normal', status: 'Approved',
  },
  {
    id: 'LRG-2024-105', propertyName: 'Ikeja Commercial Complex, Shop 9', address: 'Allen Avenue, Ikeja',
    ownerName: 'Mrs. Funke Adeleke', buyerName: 'SunRise Properties', dateSubmitted: '2026-07-04',
    priority: 'Low', status: 'Rejected',
  },
  {
    id: 'LRG-2024-106', propertyName: 'Ikoyi Waterfront Mansion', address: 'Bourdillon Road, Ikoyi',
    ownerName: 'Otunba Adeyemi Fola', buyerName: 'Prime Capital Homes', dateSubmitted: '2026-07-04',
    priority: 'High', status: 'In Review',
  },
  {
    id: 'LRG-2024-107', propertyName: 'Enugu GRA Residential Estate', address: 'Independence Layout, Enugu',
    ownerName: 'Prof. Ngozi Okonjo', buyerName: 'Dr. Samuel Duru', dateSubmitted: '2026-07-03',
    priority: 'Normal', status: 'Pending',
  },
  {
    id: 'LRG-2024-108', propertyName: 'Kano Nassarawa Layout Lot 5', address: 'Nassarawa GRA, Kano',
    ownerName: 'Alhaji Musa Danjuma', buyerName: 'Al-Amin Properties', dateSubmitted: '2026-07-03',
    priority: 'Normal', status: 'Pending',
  },
];

const PAGE_SIZE = 5;

// ── Helpers ───────────────────────────────────────────────────────────────────

function getStatusCount(items, status) {
  return items.filter(i => i.status?.toLowerCase() === status.toLowerCase()).length;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function RegistryQueue() {
  const navigate = useNavigate();

  const [allItems,   setAllItems]   = useState(SAMPLE_QUEUE);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [statusFilter,   setStatusFilter]   = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [officerFilter,  setOfficerFilter]  = useState('All');
  const [page,       setPage]       = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await verificationService.list({ limit: 50 });
        if (cancelled) return;

        if (res?.data) {
          const items = Array.isArray(res.data) ? res.data : res.data.items || [];
          if (items.length > 0) {
            setAllItems(items);
          }
        }
      } catch (err) {
        console.error('RegistryQueue fetch error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  // ── Filtering ──────────────────────────────────────────────────────────────
  const filtered = allItems.filter(item => {
    const searchLow = search.toLowerCase();
    const matchesSearch =
      !search ||
      (item.propertyName || item.id || '').toLowerCase().includes(searchLow) ||
      (item.ownerName || '').toLowerCase().includes(searchLow) ||
      (item.buyerName || '').toLowerCase().includes(searchLow) ||
      String(item.id || '').toLowerCase().includes(searchLow);

    const matchesStatus   = statusFilter   === 'All' || item.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || item.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // ── Pagination ─────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const paginated  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const pendingCount = getStatusCount(allItems, 'Pending');
  const urgentCount  = allItems.filter(i => i.priority === 'Urgent').length;

  // ── Skeleton ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerText}>
            <h1 className={styles.pageTitle}>Registry Queue</h1>
            <p className={styles.pageSubtitle}>Loading incoming land registry applications…</p>
          </div>
        </div>
        <div className={styles.skeletonWrapper}>
          {[1, 2, 3].map(n => (
            <div key={n} className={styles.skeletonRow}>
              <div className={styles.skeletonCell} style={{ width: '10%' }} />
              <div className={styles.skeletonCell} style={{ width: '22%' }} />
              <div className={styles.skeletonCell} style={{ width: '15%' }} />
              <div className={styles.skeletonCell} style={{ width: '15%' }} />
              <div className={styles.skeletonCell} style={{ width: '12%' }} />
              <div className={styles.skeletonCell} style={{ width: '10%' }} />
              <div className={styles.skeletonCell} style={{ width: '8%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>

      {/* ── Page Header ── */}
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.pageTitle}>Registry Queue</h1>
          <p className={styles.pageSubtitle}>
            Manage and process incoming land title registration applications — Government of Nigeria
          </p>
        </div>
        <div className={styles.headerBadges}>
          <span className={styles.badge}>
            <span className={styles.badgeDot} style={{ background: '#64748b' }} />
            Total: {allItems.length}
          </span>
          <span className={styles.badge}>
            <span className={styles.badgeDot} style={{ background: '#d97706' }} />
            Pending: {pendingCount}
          </span>
          <span className={`${styles.badge} ${styles.badgeUrgent}`}>
            <span className={styles.badgeDot} style={{ background: '#dc2626' }} />
            Urgent: {urgentCount}
          </span>
        </div>
      </div>

      {/* ── Filter Toolbar ── */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by property, owner, reference…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <select
          className={styles.select}
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Review">In Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          className={styles.select}
          value={priorityFilter}
          onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}
        >
          <option value="All">All Priorities</option>
          <option value="Urgent">Urgent</option>
          <option value="High">High</option>
          <option value="Normal">Normal</option>
          <option value="Low">Low</option>
        </select>

        <select
          className={styles.select}
          value={locationFilter}
          onChange={e => { setLocationFilter(e.target.value); setPage(1); }}
        >
          <option value="All">All Locations</option>
          <option value="Lagos">Lagos</option>
          <option value="Abuja">Abuja</option>
          <option value="Port Harcourt">Port Harcourt</option>
          <option value="Kano">Kano</option>
          <option value="Enugu">Enugu</option>
        </select>

        <select
          className={styles.select}
          value={officerFilter}
          onChange={e => { setOfficerFilter(e.target.value); setPage(1); }}
        >
          <option value="All">All Officers</option>
          <option value="Obi Nzelu">Obi Nzelu</option>
          <option value="A. Balogun">A. Balogun</option>
          <option value="Y. Danjuma">Y. Danjuma</option>
          <option value="E. Bassey">E. Bassey</option>
        </select>

        <button
          className={styles.bulkBtn}
          onClick={() => {}}
          title="Select items for bulk action"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          Bulk Action
        </button>
      </div>

      {/* ── Table or Empty State ── */}
      {paginated.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📂</div>
          <div className={styles.emptyTitle}>No results found</div>
          <div className={styles.emptyDesc}>
            Try adjusting your filters or search term to find registry applications.
          </div>
          <button className={styles.emptyBtn} onClick={() => { setSearch(''); setStatusFilter('All'); setPriorityFilter('All'); }}>
            Clear Filters
          </button>
        </div>
      ) : (
        <RegistryQueueTable
          queue={paginated}
          onSelect={id => navigate(`/registry/queue/${id}`)}
        />
      )}

      {/* ── Pagination ── */}
      {filtered.length > PAGE_SIZE && (
        <div className={styles.pagination}>
          <button
            className={styles.paginationBtn}
            disabled={safePage <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            ← Previous
          </button>

          <span className={styles.pageInfo}>
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
            &nbsp;·&nbsp; {filtered.length} results
          </span>

          <button
            className={styles.paginationBtn}
            disabled={safePage >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
