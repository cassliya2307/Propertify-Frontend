import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import PropertyTable from '../components/PropertyTable.jsx';
import PropertyModal from '../components/PropertyModal.jsx';
import AssignVerificationModal from '../components/AssignVerificationModal.jsx';
import PropertyDrawer from '../components/PropertyDrawer.jsx';
import DeleteModal from '../components/DeleteModal.jsx'; // Reuse DeleteModal!
import { propertiesService, verificationService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './PropertiesPage.module.css';

// For style compatibility
const pageStyles = styles || {};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  return (
    <div className={`${pageStyles.toast} ${pageStyles[`toast_${type}`]}`}>
      {type === 'success' && (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      )}
      <span>{message}</span>
      <button className={pageStyles.toastClose} onClick={onClose}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const ICONS = {
  property: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  verified: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  pending: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  rejected: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="15" y1="9" x2="9" y2="15"/>
      <line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  ),
};

const DEFAULT_FILTERS = {
  search: '',
  type: '',
  status: '',
  state: '',
  city: '',
  ownershipStatus: '',
  insuranceStatus: '',
  dateRegistered: ''
};

const STATES_CITIES = [
  { state: 'Lagos', cities: ['Lekki', 'Ikoyi', 'Victoria Island', 'Ikeja', 'Epe'] },
  { state: 'FCT Abuja', cities: ['Maitama', 'Asokoro', 'Wuse', 'Gwarinpa'] },
  { state: 'Rivers', cities: ['Port Harcourt', 'Obio-Akpor'] },
  { state: 'Oyo', cities: ['Ibadan', 'Ogbomosho'] },
  { state: 'Kano', cities: ['Kano City'] }
];

function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [allPropsForStats, setAllPropsForStats] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Modal / drawer states
  const [modal, setModal] = useState(null); // null | { type: 'create' | 'edit', property? }
  const [assignVerificationTarget, setAssignVerificationTarget] = useState(null);
  const [drawerProperty, setDrawerProperty] = useState(null);
  const [drawerInitialTab, setDrawerInitialTab] = useState('overview');
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Toast state
  const [toast, setToast] = useState(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await propertiesService.list({ limit: 1000 });
      if (res.success) {
        const propData = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        setAllPropsForStats(propData);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchPropertyData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await propertiesService.list({
        search: debouncedSearch,
        type: filters.type,
        status: filters.status,
        state: filters.state,
        city: filters.city,
        ownershipStatus: filters.ownershipStatus,
        insuranceStatus: filters.insuranceStatus,
        dateRegistered: filters.dateRegistered,
        limit: 1000,
      });
      if (res.success) {
        const propData = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        setProperties(propData);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load properties list.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchPropertyData();
  }, [fetchPropertyData]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Compute live KPIs
  const stats = useMemo(() => ({
    total: allPropsForStats.length,
    verified: allPropsForStats.filter(p => p.status === 'verified' || p.status === 'approved').length,
    pending: allPropsForStats.filter(p => p.status === 'pending' || p.status === 'assigned' || p.status === 'in-progress').length,
    rejected: allPropsForStats.filter(p => p.status === 'rejected').length,
  }), [allPropsForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => {
      const updated = { ...prev, [key]: value };
      if (key === 'state') updated.city = ''; // Clear city when state changes
      return updated;
    });
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchPropertyData();
    fetchStats();
    showToast('Property list refreshed successfully.');
  }, [fetchPropertyData, fetchStats, showToast]);

  const handleSaveProperty = useCallback(async (propData) => {
    try {
      if (modal?.type === 'edit') {
        await propertiesService.update(propData.id, propData);
        showToast(`${propData.title} updated successfully.`);
      } else {
        await propertiesService.create(propData);
        showToast(`${propData.title} registered successfully.`);
      }
      setModal(null);
      fetchPropertyData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to save property.', 'error');
    }
  }, [modal, fetchPropertyData, fetchStats, showToast]);

  const handleDeleteConfirm = useCallback(async (prop) => {
    try {
      await propertiesService.delete(prop.id);
      showToast(`${prop.title} has been deleted.`);
      setDeleteTarget(null);
      setDrawerProperty(null);
      fetchPropertyData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to delete property.', 'error');
    }
  }, [fetchPropertyData, fetchStats, showToast]);

  const handleArchiveProperty = useCallback(async (prop) => {
    try {
      await propertiesService.update(prop.id, { status: 'archived' });
      showToast(`${prop.title} archived successfully.`);
      fetchPropertyData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to archive property.', 'error');
    }
  }, [fetchPropertyData, fetchStats, showToast]);

  const handleAssignVerification = useCallback(async (propertyId, assignData) => {
    try {
      // Find if verification request exists
      const listRes = await verificationService.list({ limit: 100 });
      let verif = (listRes.data || []).find(v => v.propertyId === propertyId);

      if (verif) {
        await verificationService.updateStatus(verif.id, {
          status: 'assigned',
          officerId: assignData.officerId,
          officerName: assignData.officerName,
          notes: assignData.notes
        });
      } else {
        const prop = properties.find(p => p.id === propertyId);
        await verificationService.create({
          propertyId,
          propertyName: prop?.title || 'Property',
          ownerId: prop?.ownerId || 'unknown',
          ownerName: prop?.ownerName || 'unknown',
          officerId: assignData.officerId,
          officerName: assignData.officerName,
          status: 'assigned',
          notes: assignData.notes
        });
      }

      // Update property verification status
      await propertiesService.update(propertyId, { status: 'assigned' });
      showToast('Verification officer assigned successfully.');
      fetchPropertyData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to assign verification officer.', 'error');
    }
  }, [properties, fetchPropertyData, fetchStats, showToast]);

  // CSV Export utility
  const handleExportCSV = useCallback(() => {
    if (properties.length === 0) {
      showToast('No property records available to export.', 'error');
      return;
    }
    const headers = ['Property ID', 'Title', 'Address', 'State', 'City', 'Owner Name', 'Owner ID', 'Type', 'Verification Status', 'Trust Score', 'Insurance Status', 'Value (NGN)', 'Date Registered'];
    const rows = properties.map(p => [
      p.id,
      p.title,
      (p.streetAddress || p.address),
      p.state,
      p.city,
      p.ownerName,
      p.ownerId,
      p.type,
      p.status,
      p.trustScore,
      p.insuranceStatus,
      (p.estimatedValue ?? p.price ?? 0),
      p.createdDate
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_properties_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [properties, showToast]);

  const handleOpenDrawer = (property, tab = 'overview') => {
    setDrawerProperty(property);
    setDrawerInitialTab(tab);
  };

  const hasActiveFilters = Object.values(filters).some(val => val !== '');
  const selectedStateObj = STATES_CITIES.find(s => s.state === filters.state);
  const citiesForState = selectedStateObj ? selectedStateObj.cities : [];

  return (
    <div className={pageStyles.page}>
      {/* Page Header */}
      <div className={pageStyles.pageHeader}>
        <div>
          <h1 className={pageStyles.pageTitle}>Property Management</h1>
          <p className={pageStyles.pageSubtitle}>
            Manage all registered properties, ownership records, verification progress, and associated documents.
          </p>
        </div>
        <div className={pageStyles.headerActions}>
          <button className={pageStyles.refreshBtn} onClick={handleRefresh} title="Refresh lists">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Refresh
          </button>
          <button className={pageStyles.exportBtn} onClick={handleExportCSV}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export CSV
          </button>
          <button className={pageStyles.addBtn} onClick={() => setModal({ type: 'create' })}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Register Property
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={pageStyles.kpiGrid}>
        <DashboardCard
          title="Total Properties" value={stats.total.toLocaleString()}
          color="blue" icon={ICONS.property}
        />
        <DashboardCard
          title="Verified Properties" value={stats.verified.toLocaleString()}
          color="green" icon={ICONS.verified}
        />
        <DashboardCard
          title="Pending Verification" value={stats.pending.toLocaleString()}
          color="orange" icon={ICONS.pending}
        />
        <DashboardCard
          title="Rejected Properties" value={stats.rejected.toLocaleString()}
          color="purple" icon={ICONS.rejected}
        />
      </div>

      {/* Filters Toolbar Card */}
      <div className={pageStyles.tableCard}>
        <div className={pageStyles.tableCardHeader}>
          <div className={pageStyles.filterToolbar}>
            <div className={pageStyles.searchRow}>
              {/* Search */}
              <div className={pageStyles.searchWrapper}>
                <svg className={pageStyles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  type="search"
                  className={pageStyles.searchInput}
                  placeholder="Search by ID, name, owner, or address..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Type Select */}
              <select
                className={pageStyles.select}
                value={filters.type}
                onChange={e => handleFilterChange('type', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
                <option value="agricultural">Agricultural</option>
                <option value="mixed-use">Mixed-Use</option>
              </select>

              {/* Verification Status */}
              <select
                className={pageStyles.select}
                value={filters.status}
                onChange={e => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="assigned">Assigned</option>
                <option value="in-progress">In Progress</option>
                <option value="verified">Verified/Approved</option>
                <option value="rejected">Rejected</option>
              </select>

              {/* Toggle Advanced */}
              <button className={pageStyles.toggleAdvBtn} onClick={() => setShowAdvanced(!showAdvanced)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                </svg>
                Filters
              </button>

              {hasActiveFilters && (
                <button className={pageStyles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            {/* Advanced Filters Drawer/Row */}
            {showAdvanced && (
              <div className={pageStyles.advancedRow}>
                {/* State */}
                <select
                  className={pageStyles.select}
                  value={filters.state}
                  onChange={e => handleFilterChange('state', e.target.value)}
                >
                  <option value="">All States</option>
                  {STATES_CITIES.map(s => (
                    <option key={s.state} value={s.state}>{s.state}</option>
                  ))}
                </select>

                {/* City */}
                <select
                  className={pageStyles.select}
                  value={filters.city}
                  onChange={e => handleFilterChange('city', e.target.value)}
                  disabled={!filters.state}
                >
                  <option value="">All Cities</option>
                  {citiesForState.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Ownership Status */}
                <select
                  className={pageStyles.select}
                  value={filters.ownershipStatus}
                  onChange={e => handleFilterChange('ownershipStatus', e.target.value)}
                >
                  <option value="">All Ownership</option>
                  <option value="verified">Verified</option>
                  <option value="pending-registry">Pending Registry</option>
                  <option value="disputed">Disputed</option>
                  <option value="transferred">Transferred</option>
                </select>

                {/* Insurance Status */}
                <select
                  className={pageStyles.select}
                  value={filters.insuranceStatus}
                  onChange={e => handleFilterChange('insuranceStatus', e.target.value)}
                >
                  <option value="">All Insurance</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="none">None</option>
                </select>

                {/* Date Registered */}
                <select
                  className={pageStyles.select}
                  value={filters.dateRegistered}
                  onChange={e => handleFilterChange('dateRegistered', e.target.value)}
                >
                  <option value="">All Time</option>
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="365">Last year</option>
                </select>
              </div>
            )}

            <div className={pageStyles.metaRow}>
              <span>Showing <strong>{properties.length}</strong> of <strong>{stats.total}</strong> properties</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={pageStyles.loaderContainer}>
            <div className={pageStyles.spinner} />
            <p className={pageStyles.pageSubtitle}>Loading properties list...</p>
          </div>
        ) : (
          <PropertyTable
            properties={properties}
            onView={(p) => handleOpenDrawer(p, 'overview')}
            onEdit={(p) => setModal({ type: 'edit', property: p })}
            onAssignVerification={(p) => setAssignVerificationTarget(p)}
            onViewDocuments={(p) => handleOpenDrawer(p, 'documents')}
            onViewTrustScore={(p) => handleOpenDrawer(p, 'trust')}
            onViewInsurance={(p) => handleOpenDrawer(p, 'trust')}
            onArchive={handleArchiveProperty}
            onDelete={(p) => setDeleteTarget(p)}
          />
        )}
      </div>

      {/* Create/Edit Modal */}
      {modal && (
        <PropertyModal
          mode={modal.type}
          property={modal.property}
          onClose={() => setModal(null)}
          onSave={handleSaveProperty}
        />
      )}

      {/* Assign Verification Modal */}
      {assignVerificationTarget && (
        <AssignVerificationModal
          property={assignVerificationTarget}
          onClose={() => setAssignVerificationTarget(null)}
          onSave={handleAssignVerification}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteModal
          user={deleteTarget} // DeleteModal expects user prop but works on any object with name/title/id
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* Details Drawer */}
      {drawerProperty && (
        <PropertyDrawer
          property={drawerProperty}
          initialTab={drawerInitialTab}
          onClose={() => setDrawerProperty(null)}
          onEdit={(p) => {
            setDrawerProperty(null);
            setModal({ type: 'edit', property: p });
          }}
          onDelete={(p) => {
            setDrawerProperty(null);
            setDeleteTarget(p);
          }}
        />
      )}

      {/* In-app Toast message */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default PropertiesPage;
