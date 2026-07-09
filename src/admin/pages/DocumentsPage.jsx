import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import DocumentTable from '../components/DocumentTable.jsx';
import DocumentDrawer from '../components/DocumentDrawer.jsx';
import UploadWizardModal from '../components/UploadWizardModal.jsx';
import DeleteModal from '../components/DeleteModal.jsx';
import { documentsService, usersService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './DocumentsPage.module.css';

const DEFAULT_FILTERS = {
  search: '',
  type: '',
  status: '',
  state: '',
  propertyType: '',
  date: '',
  officerId: '',
};

const DOC_TYPES = [
  { value: 'coo', label: 'Certificate of Occupancy' },
  { value: 'survey-plan', label: 'Survey Plan' },
  { value: 'title-deed', label: 'Title Deed' },
  { value: 'deed-of-assignment', label: 'Deed of Assignment' },
  { value: 'governors-consent', label: "Governor's Consent" },
  { value: 'tax-clearance', label: 'Tax Clearance' },
  { value: 'building-approval', label: 'Building Approval' },
  { value: 'identity-document', label: 'Identity Documents' },
  { value: 'utility-bill', label: 'Utility Bills' },
  { value: 'inspection-report', label: 'Inspection Reports' },
  { value: 'insurance-certificate', label: 'Insurance Certificates' },
  { value: 'valuation-report', label: 'Valuation Reports' },
  { value: 'legal-opinion', label: 'Legal Opinions' }
];

const STATES = ['Lagos', 'FCT Abuja', 'Rivers', 'Oyo', 'Kano'];

function Toast({ message, type, onClose }) {
  return (
    <div className={`${styles.toast} ${styles[`toast_${type}`]}`}>
      {type === 'success' && (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      )}
      <span>{message}</span>
      <button className={styles.toastClose} onClick={onClose}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}

function formatStorage(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [allDocsForStats, setAllDocsForStats] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Modal / Drawer state
  const [showUploadWizard, setShowUploadWizard] = useState(false);
  const [drawerTarget, setDrawerTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const res = await documentsService.list({ limit: 1000 });
      if (res.success) {
        setAllDocsForStats(res.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadOfficers = useCallback(async () => {
    try {
      const res = await usersService.getUsers({ role: 'officer', limit: 100 });
      if (res.success) setOfficers(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await documentsService.list({
        search: debouncedSearch,
        type: filters.type,
        status: filters.status,
        state: filters.state,
        propertyType: filters.propertyType,
        date: filters.date,
        officerId: filters.officerId,
        limit: 1000
      });
      if (res.success) {
        setDocuments(res.data || []);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load documents list.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters, showToast]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useEffect(() => {
    loadStats();
    loadOfficers();
  }, [loadStats, loadOfficers]);

  // Compute live KPIs
  const stats = useMemo(() => {
    const list = allDocsForStats;
    const totalBytes = list.reduce((acc, doc) => acc + (doc.sizeBytes || 0), 0);
    return {
      total: list.length,
      pending: list.filter(d => d.status === 'pending').length,
      verified: list.filter(d => d.status === 'verified' || d.status === 'approved').length,
      rejected: list.filter(d => d.status === 'rejected').length,
      storage: formatStorage(totalBytes)
    };
  }, [allDocsForStats]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleRefresh = useCallback(() => {
    fetchDocuments();
    loadStats();
    showToast('Registry documents refreshed successfully.');
  }, [fetchDocuments, loadStats, showToast]);

  const handleSaveUpload = async (docData) => {
    try {
      const res = await documentsService.upload(docData);
      if (res.success) {
        showToast(`Document "${docData.title}" filed successfully.`);
        fetchDocuments();
        loadStats();
      }
    } catch (err) {
      showToast(err.message || 'Failed to file document.', 'error');
    }
  };

  const handleApproveDoc = async (docId) => {
    try {
      await documentsService.updateStatus(docId, { status: 'verified' });
      showToast('Document approved.');
      fetchDocuments();
      loadStats();
      if (drawerTarget && drawerTarget.id === docId) {
        setDrawerTarget(prev => ({ ...prev, status: 'verified' }));
      }
    } catch (err) {
      showToast('Failed to approve document.', 'error');
    }
  };

  const handleRejectDoc = async (docId) => {
    try {
      await documentsService.updateStatus(docId, { status: 'rejected' });
      showToast('Document rejected.', 'error');
      fetchDocuments();
      loadStats();
      if (drawerTarget && drawerTarget.id === docId) {
        setDrawerTarget(prev => ({ ...prev, status: 'rejected' }));
      }
    } catch (err) {
      showToast('Failed to reject document.', 'error');
    }
  };

  const handleUpdateNotes = async (docId, notes, offId, offName) => {
    try {
      const payload = { notes };
      if (offId) {
        payload.officerId = offId;
        payload.officerName = offName;
      }
      await documentsService.updateStatus(docId, payload);
      fetchDocuments();
      if (drawerTarget && drawerTarget.id === docId) {
        setDrawerTarget(prev => ({ ...prev, notes, officerId: offId, officerName: offName }));
      }
    } catch (err) {
      showToast('Failed to save document updates.', 'error');
    }
  };

  const handleDeleteConfirm = async (doc) => {
    try {
      await documentsService.delete(doc.id);
      showToast(`Document "${doc.title}" deleted.`);
      setDeleteTarget(null);
      setDrawerTarget(null);
      fetchDocuments();
      loadStats();
    } catch (err) {
      showToast('Failed to delete document.', 'error');
    }
  };

  // CSV Export utility
  const handleExportCSV = useCallback(() => {
    if (documents.length === 0) {
      showToast('No document records available to export.', 'error');
      return;
    }
    const headers = ['Document ID', 'Document Name', 'Doc Number', 'Property ID', 'Owner ID', 'Type', 'Status', 'File Size (Bytes)', 'Upload Date'];
    const rows = documents.map(d => [
      d.id,
      d.title,
      d.docNumber || 'DOC-NUM-RAW',
      d.propertyId,
      d.uploadedBy || 'Owner',
      d.type,
      d.status,
      d.sizeBytes,
      d.uploadedAt
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_documents_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [documents, showToast]);

  const hasActiveFilters = Object.values(filters).some(val => val !== '');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Document Management</h1>
          <p className={styles.pageSubtitle}>
            Manage all uploaded property documents, legal files, ownership records, certificates and supporting evidence.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.refreshBtn} onClick={handleRefresh} title="Refresh File List">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Refresh
          </button>
          <button className={styles.exportBtn} onClick={handleExportCSV}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export
          </button>
          <button className={styles.addBtn} onClick={() => setShowUploadWizard(true)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Upload Documents
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        <DashboardCard title="Total Documents" value={stats.total.toString()} color="blue" />
        <DashboardCard title="Pending Review" value={stats.pending.toString()} color="orange" />
        <DashboardCard title="Verified Documents" value={stats.verified.toString()} color="green" />
        <DashboardCard title="Rejected Documents" value={stats.rejected.toString()} color="red" />
        <DashboardCard title="Storage Used" value={stats.storage} color="purple" />
      </div>

      {/* Filters Toolbar card */}
      <div className={styles.tableCard}>
        <div className={styles.tableCardHeader}>
          <div className={styles.filterToolbar}>
            <div className={styles.searchRow}>
              {/* Search */}
              <div className={styles.searchWrapper}>
                <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search by ID, title, owner, or document number..."
                  value={filters.search}
                  onChange={e => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Type Select */}
              <select
                className={styles.select}
                value={filters.type}
                onChange={e => handleFilterChange('type', e.target.value)}
              >
                <option value="">All Types</option>
                {DOC_TYPES.map(d => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>

              {/* Status Select */}
              <select
                className={styles.select}
                value={filters.status}
                onChange={e => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>

              {/* Advanced toggle */}
              <button className={styles.toggleAdvBtn} onClick={() => setShowAdvanced(!showAdvanced)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                </svg>
                Filters
              </button>

              {hasActiveFilters && (
                <button className={styles.resetBtn} onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            {/* Advanced Filters Row */}
            {showAdvanced && (
              <div className={styles.advancedRow}>
                {/* State Select */}
                <select
                  className={styles.select}
                  value={filters.state}
                  onChange={e => handleFilterChange('state', e.target.value)}
                >
                  <option value="">All States</option>
                  {STATES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>

                {/* Property Type select */}
                <select
                  className={styles.select}
                  value={filters.propertyType}
                  onChange={e => handleFilterChange('propertyType', e.target.value)}
                >
                  <option value="">All Property Types</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="industrial">Industrial</option>
                  <option value="agricultural">Agricultural</option>
                  <option value="mixed-use">Mixed-Use</option>
                </select>

                {/* Officer select */}
                <select
                  className={styles.select}
                  value={filters.officerId}
                  onChange={e => handleFilterChange('officerId', e.target.value)}
                >
                  <option value="">All Assigned Officers</option>
                  {officers.map(o => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>

                {/* Date Select */}
                <select
                  className={styles.select}
                  value={filters.date}
                  onChange={e => handleFilterChange('date', e.target.value)}
                >
                  <option value="">All Upload Dates</option>
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="365">Last year</option>
                </select>
              </div>
            )}

            <div className={styles.metaRow}>
              <span>Showing <strong>{documents.length}</strong> of <strong>{allDocsForStats.length}</strong> files</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.spinner} />
            <p className={styles.pageSubtitle}>Loading registry documents...</p>
          </div>
        ) : (
          <DocumentTable
            documents={documents}
            onView={(d) => setDrawerTarget(d)}
            onDownload={(d) => window.open(d.url)}
            onApprove={(d) => handleApproveDoc(d.id)}
            onReject={(d) => handleRejectDoc(d.id)}
            onDelete={(d) => setDeleteTarget(d)}
          />
        )}
      </div>

      {/* Upload Wizard */}
      {showUploadWizard && (
        <UploadWizardModal
          onClose={() => setShowUploadWizard(false)}
          onSave={handleSaveUpload}
        />
      )}

      {/* Details drawer */}
      {drawerTarget && (
        <DocumentDrawer
          documentItem={drawerTarget}
          onClose={() => setDrawerTarget(null)}
          onApprove={handleApproveDoc}
          onReject={handleRejectDoc}
          onUpdateNotes={handleUpdateNotes}
          onDelete={(d) => {
            setDrawerTarget(null);
            setDeleteTarget(d);
          }}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <DeleteModal
          user={deleteTarget} // DeleteModal expects user prop but matches title/id attributes
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* Toast Alert messages */}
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

export default DocumentsPage;
