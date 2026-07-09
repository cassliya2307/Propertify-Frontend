import { useEffect, useState, useMemo } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import CaseCard from './components/CaseCard.jsx';
import styles from './LawyerCases.module.css';

function LawyerCases() {
  const [cases, setCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    async function loadCases() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success && res.data) {
          // Add default mock priorities if missing
          const mapped = res.data.map((item, idx) => ({
            ...item,
            priority: item.priority || (idx % 2 === 0 ? 'High' : 'Medium'),
            dueDate: item.dueDate || '2026-07-20'
          }));
          setCases(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCases();
  }, []);

  const filtered = useMemo(() => {
    return cases.filter(c => {
      const matchSearch = c.propertyName?.toLowerCase().includes(search.toLowerCase()) ||
                          c.buyerName?.toLowerCase().includes(search.toLowerCase());
      const matchPrio = priorityFilter === 'all' || c.priority?.toLowerCase() === priorityFilter.toLowerCase();
      const matchStatus = statusFilter === 'all' || c.status?.toLowerCase() === statusFilter.toLowerCase();
      return matchSearch && matchPrio && matchStatus;
    });
  }, [cases, search, priorityFilter, statusFilter]);

  const handleSelectCase = (id) => {
    window.location.href = `/lawyer/property/${id}`;
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Assigned Property Cases"
        subtitle="Manage secure transaction folders, check compliance status, and clear land records."
      />

      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={styles.select}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="assigned">Assigned</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className={styles.select}>
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <input
          type="search"
          placeholder="Search properties or buyers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <PortalEmptyState
          title="No cases match criteria"
          description="Try adjusting your filter options or search queries."
        />
      ) : (
        <div className={styles.grid}>
          {filtered.map(c => (
            <CaseCard
              key={c.id}
              caseItem={c}
              onClick={handleSelectCase}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default LawyerCases;
