import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { documentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import styles from './SellerDocuments.module.css';

const DOC_TYPES = [
  { value: 'Title Deed', label: 'Title Deed' },
  { value: 'Survey Map', label: 'Survey Map' },
  { value: 'Building Plan', label: 'Building Plan' },
  { value: 'Tax Clearance', label: 'Tax Clearance' },
  { value: 'Certificate of Occupancy', label: 'Certificate of Occupancy' },
];

function SellerDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedType, setSelectedType] = useState('Title Deed');
  const [replaceDocId, setReplaceDocId] = useState(null);

  const loadDocuments = async () => {
    setIsLoading(true);
    try {
      const res = await documentsService.list({ limit: 100 });
      if (res.success) setDocuments(res.data?.content || res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      if (replaceDocId) {
        // REPLACE Flow
        // 1. Delete previous doc
        await documentsService.delete(replaceDocId);
        // 2. Upload new doc
        const res = await documentsService.upload({
          title: file.name,
          type: selectedType,
          uploadedBy: user?.name || 'Seller Agent',
          propertyId: 'PROP-001',
          status: 'pending'
        });
        if (res.success && res.data) {
          setDocuments(prev => prev.map(d => d.id === replaceDocId ? res.data : d));
          alert('Document replaced successfully under review.');
        }
      } else {
        // NEW UPLOAD Flow
        const res = await documentsService.upload({
          title: file.name,
          type: selectedType,
          uploadedBy: user?.name || 'Seller Agent',
          propertyId: 'PROP-001',
          status: 'pending'
        });
        if (res.success && res.data) {
          setDocuments(prev => [res.data, ...prev]);
          alert('Document uploaded successfully.');
        }
      }
    } catch (err) {
      console.error(err);
      alert('Operation failed.');
    } finally {
      setIsUploading(false);
      setReplaceDocId(null);
      e.target.value = ''; // Reset input
    }
  };

  const triggerUploadClick = () => {
    setReplaceDocId(null);
    document.getElementById('seller-file-uploader').click();
  };

  const triggerReplaceClick = (docId, type) => {
    setReplaceDocId(docId);
    setSelectedType(type);
    document.getElementById('seller-file-uploader').click();
  };

  const handleDelete = async (docId) => {
    if (!confirm('Are you sure you want to permanently delete this document?')) return;
    try {
      const res = await documentsService.delete(docId);
      if (res.success) {
        setDocuments(prev => prev.filter(d => d.id !== docId));
        alert('Document deleted successfully.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete document.');
    }
  };

  return (
    <div className={styles.container}>
      <input
        type="file"
        id="seller-file-uploader"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <PortalHeader
        title="Property Documents"
        subtitle="Manage and upload land surveys, deeds, C of O, and building tax filings."
        actions={
          <div className={styles.actionToolbar}>
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className={styles.selectType}
            >
              {DOC_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <button
              type="button"
              className={styles.uploadBtn}
              onClick={triggerUploadClick}
              disabled={isUploading}
            >
              {isUploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={3} />
      ) : documents.length === 0 ? (
        <PortalEmptyState
          title="No property documents uploaded"
          description="Please upload structural building plans, title deed copies, or survey coordinates."
          actionLabel="Upload Title Deed"
          onAction={triggerUploadClick}
        />
      ) : (
        <div className={styles.grid}>
          {documents.map(d => {
            const docName = d.title || d.name || 'Untitled document';
            const docId = d.id;
            const docType = d.type || 'Title Deed';
            const status = d.status || 'pending';
            const docDate = d.uploadedAt || d.dateUploaded || new Date().toISOString();

            return (
              <div key={docId} className={styles.card}>
                <div className={styles.cardIcon}>
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>

                <div className={styles.meta}>
                  <strong className={styles.docName}>{docName}</strong>
                  <span className={styles.docTypeLabel}>Type: {docType}</span>
                  <span className={styles.docSub}>ID: {docId} • Version: {d.version || 'v1.0'}</span>
                  <span className={styles.docDate}>Uploaded: {new Date(docDate).toLocaleDateString()}</span>
                  
                  <div style={{ marginTop: '8px' }}>
                    <span className={`badge ${status === 'verified' ? 'badge-success' : status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                      {status}
                    </span>
                  </div>
                </div>

                <div className={styles.actions}>
                  <a
                    href="#download"
                    className={styles.downloadLink}
                    onClick={(e) => { e.preventDefault(); alert('Downloading certificate file...'); }}
                  >
                    Download
                  </a>
                  <button
                    className={styles.replaceBtn}
                    onClick={() => triggerReplaceClick(docId, docType)}
                  >
                    Replace
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(docId)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SellerDocuments;
