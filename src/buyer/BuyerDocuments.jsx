import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { documentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalEmptyState, PortalLoadingSkeleton } from '../portal/index.js';
import styles from './BuyerDocuments.module.css';

function BuyerDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    async function loadDocuments() {
      setIsLoading(true);
      try {
        const res = await documentsService.list({ limit: 100 });
        if (res.success) setDocuments(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDocuments();
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const propertyId = prompt("Enter the Property ID this document belongs to:");
    if (!propertyId) {
      alert("Property ID is required to upload a document.");
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', 'TITLE_DEED');
      formData.append('documentName', file.name);
      formData.append('propertyId', propertyId);

      const res = await documentsService.upload(formData);
      if (res.success && res.data) {
        setDocuments(prev => [res.data, ...prev]);
        alert('Document uploaded successfully.');
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed. Please check the Property ID and try again.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const triggerUploadClick = () => {
    document.getElementById('file-uploader').click();
  };

  const handleDelete = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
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
        id="file-uploader"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <PortalHeader
        title="My Documents"
        subtitle="Manage title deeds, tax clearances, survey maps, or download verify certificates."
        actions={
          <button
            type="button"
            className={styles.uploadBtn}
            onClick={triggerUploadClick}
            disabled={isUploading}
          >
            {isUploading ? 'Uploading...' : 'Upload Document'}
          </button>
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={3} />
      ) : documents.length === 0 ? (
        <PortalEmptyState
          title="No documents uploaded"
          description="Upload your legal deeds, titles, and tax clearance certificates."
          actionLabel="Upload Document"
          onAction={triggerUploadClick}
        />
      ) : (
        <div className={styles.grid}>
          {documents.map(d => {
            const docName = d.title || d.name || 'Untitled Document';
            const docId = d.id;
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
                    onClick={(e) => { e.preventDefault(); alert('Downloading document...'); }}
                  >
                    Download
                  </a>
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

export default BuyerDocuments;
