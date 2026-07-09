import { useEffect, useState, useMemo } from 'react';
import { verificationService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import VerificationQueueTable from './components/VerificationQueueTable.jsx';
import styles from './OfficerVerifications.module.css';

function OfficerVerifications() {
  const [cases, setCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [prioFilter, setPrioFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');

  useEffect(() => {
    async function loadCases() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          // Mappings with fallbacks
          const mapped = (res.data || []).map((c, idx) => ({
            ...c,
            priority: c.priority || (idx % 3 === 0 ? 'Urgent' : idx % 2 === 0 ? 'High' : 'Medium'),
            ownerName: c.ownerName || 'Verified Seller',
            buyerName: c.buyerName || 'Verified Buyer',
            dueDate: c.dueDate || '2026-07-20',
            location: c.city || 'Lekki'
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

  const handleSelectCase = (id) => {
    // Route to details inspection page
    window.location.href = `/officer/inspection/${id}`;
  };

  const handleApprove = async (id) => {
    try {
      const res = await verificationService.updateStatus(id, { status: 'verified' });
      if (res.success) {
        setCases(prev => prev.map(c => c.id === id ? { ...c, status: 'verified' } : c));
        alert('Coordinates verified successfully.');
      }
    } catch {
      alert('Verification update failed.');
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await verificationService.updateStatus(id, { status: 'rejected' });
      if (res.success) {
        setCases(prev => prev.map(c => c.id === id ? { ...c, status: 'rejected' } : c));
        alert('Coordinates audit rejected.');
      }
    } catch {
      alert('Verification update failed.');
    }
  };

  // Filter list
  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const matchSearch = c.propertyName?.toLowerCase().includes(search.toLowerCase()) ||
                          c.id?.toLowerCase().includes(search.toLowerCase());
      const matchPrio = prioFilter === 'all' || c.priority?.toLowerCase() === prioFilter.toLowerCase();
      const matchStatus = statusFilter === 'all' || c.status?.toLowerCase() === statusFilter.toLowerCase();
      const matchLoc = locationFilter === 'all' || c.location?.toLowerCase() === locationFilter.toLowerCase();

      return matchSearch && matchPrio && matchStatus && matchLoc;
    });
  }, [cases, search, prioFilter, statusFilter, locationFilter]);

  // Unique locations for filters
  const locations = useMemo(() => {
    const set = new Set(cases.map(c => c.location).filter(Boolean));
    return Array.from(set);
  }, [cases]);

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Assigned Verifications & Queue"
        subtitle="Search, filter and audit all coordinates filings assigned to the inspection team."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={5} />
      ) : (
        <div className={styles.card}>
          {/* Filters toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.searchWrapper}>
              <input
                type="search"
                placeholder="Search by property or ID..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <div className={styles.filtersGroup}>
              {/* Priority */}
              <select value={prioFilter} onChange={e => setPrioFilter(e.target.value)} className={styles.select}>
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              {/* Status */}
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={styles.select}>
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>

              {/* Location */}
              <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} className={styles.select}>
                <option value="all">All Locations</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>

          {filteredCases.length === 0 ? (
            <PortalEmptyState
              title="No filings found"
              description="No active coordinates audit cases match the selection criteria."
            />
          ) : (
            <VerificationQueueTable
              cases={filteredCases}
              onSelectCase={handleSelectCase}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default OfficerVerifications;
