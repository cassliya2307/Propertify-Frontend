import { useState, useEffect, useCallback, useMemo } from 'react';
import { propertiesService, usersService } from '../../services/index.js';
import StatusBadge from './StatusBadge.jsx';
import styles from './DocumentDrawer.module.css';

const TYPE_LABELS = {
  'title-deed': 'Title Deed',
  'survey-plan': 'Survey Plan',
  'coo': 'Certificate of Occupancy',
  'deed-of-assignment': 'Deed of Assignment',
  'governors-consent': "Governor's Consent",
  'tax-clearance': 'Tax Clearance',
  'building-approval': 'Building Approval',
  'identity-document': 'Identity Document',
  'utility-bill': 'Utility Bill',
  'inspection-report': 'Inspection Report',
  'insurance-certificate': 'Insurance Certificate',
  'valuation-report': 'Valuation Report',
  'legal-opinion': 'Legal Opinion',
};

function DocumentDrawer({
  documentItem,
  onClose,
  onApprove,
  onReject,
  onUpdateNotes,
  onDelete
}) {
  const [property, setProperty] = useState(null);
  const [owner, setOwner] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [assignedOfficerId, setAssignedOfficerId] = useState(documentItem.officerId || '');
  const [comments, setComments] = useState(documentItem.notes || '');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('metadata');

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Load property
      const propRes = await propertiesService.getById(documentItem.propertyId);
      if (propRes.success) setProperty(propRes.data);

      // 2. Load owner/uploadedBy user
      const userRes = await usersService.getUsers({ search: documentItem.uploadedBy });
      if (userRes.success && userRes.data?.length > 0) {
        setOwner(userRes.data[0]);
      }

      // 3. Load officers list
      const offRes = await usersService.getUsers({ role: 'officer', limit: 100 });
      if (offRes.success) setOfficers(offRes.data || []);

    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [documentItem]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  // Sync state if documentItem changes
  useEffect(() => {
    setAssignedOfficerId(documentItem.officerId || '');
    setComments(documentItem.notes || '');
  }, [documentItem]);

  // Version History Mock
  const versions = useMemo(() => {
    return [
      { version: 'v1.0', date: documentItem.uploadedAt, uploader: documentItem.uploadedBy || 'Owner', changes: 'Initial document submission' }
    ];
  }, [documentItem]);

  // Audit Logs Mock
  const auditLogs = useMemo(() => {
    const logs = [
      { action: 'Uploaded', user: documentItem.uploadedBy || 'Owner', date: documentItem.uploadedAt, description: 'File registered on platform.' },
      { action: 'Viewed', user: 'Admin Portal', date: new Date().toISOString().split('T')[0], description: 'Document preview fetched.' }
    ];
    if (documentItem.status === 'verified') {
      logs.push({ action: 'Verified', user: 'Admin Officer', date: new Date().toISOString().split('T')[0], description: 'Registry validation checks approved.' });
    }
    if (documentItem.status === 'rejected') {
      logs.push({ action: 'Rejected', user: 'Admin Officer', date: new Date().toISOString().split('T')[0], description: 'Document checklist failed validation.' });
    }
    return logs.reverse();
  }, [documentItem]);

  const handleCommentsSubmit = (e) => {
    e.preventDefault();
    onUpdateNotes(documentItem.id, comments);
    alert('Review comments saved successfully.');
  };

  const handleAssignOfficerChange = (e) => {
    const nextOffId = e.target.value;
    setAssignedOfficerId(nextOffId);
    const off = officers.find(o => o.id === nextOffId);
    if (off) {
      onUpdateNotes(documentItem.id, comments, off.id, off.name);
      alert(`Officer ${off.name} assigned to audit this document.`);
    }
  };

  const isPending = documentItem.status === 'pending';

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close document drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <div className={styles.headerBadgeRow}>
                <span className={styles.docId}>{documentItem.id}</span>
                <StatusBadge status={documentItem.status} />
              </div>
              <h2 className={styles.title}>{documentItem.title}</h2>
            </div>
          </div>
          <button className={styles.closePanelBtn} onClick={onClose}>Close panel</button>
        </div>

        {/* Tab Headers */}
        <div className={styles.tabs}>
          <button className={activeTab === 'metadata' ? styles.tabActive : ''} onClick={() => setActiveTab('metadata')}>Metadata & File</button>
          <button className={activeTab === 'review' ? styles.tabActive : ''} onClick={() => setActiveTab('review')}>Review Queue</button>
          <button className={activeTab === 'versions' ? styles.tabActive : ''} onClick={() => setActiveTab('versions')}>Versions ({versions.length})</button>
          <button className={activeTab === 'audit' ? styles.tabActive : ''} onClick={() => setActiveTab('audit')}>Audit Trail</button>
        </div>

        {/* Scroll Content */}
        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading document details...</p>
            </div>
          ) : (
            <div className={styles.panelContent}>
              {/* Preview block */}
              {activeTab === 'metadata' && (
                <>
                  <div className={styles.previewContainer}>
                    <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#2D6A4F" strokeWidth="1.2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                    </svg>
                    <span className={styles.previewLabel}>File Name: {documentItem.title}.pdf</span>
                    <a href={documentItem.url} target="_blank" rel="noreferrer" className={styles.downloadLink}>
                      Download File
                    </a>
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Document Metadata</h3>
                    <div className={styles.metadataGrid}>
                      <div>
                        <label>Document Number</label>
                        <span>{documentItem.docNumber || 'DOC-NUM-RAW'}</span>
                      </div>
                      <div>
                        <label>Document Type</label>
                        <span>{TYPE_LABELS[documentItem.type] || documentItem.type}</span>
                      </div>
                      <div>
                        <label>File Size</label>
                        <span>{(documentItem.sizeBytes / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                      <div>
                        <label>Upload Date</label>
                        <span>{new Date(documentItem.uploadedAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {property && (
                    <div className={styles.section}>
                      <h3 className={styles.sectionTitle}>Associated Property</h3>
                      <div className={styles.ownerCard}>
                        <div className={styles.propAvatar}>P</div>
                        <div>
                          <span className={styles.ownerNameText}>{property.title}</span>
                          <span className={styles.ownerIdText}>ID: {property.id} • {property.state}, {property.city}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {owner && (
                    <div className={styles.section}>
                      <h3 className={styles.sectionTitle}>Owner Account Details</h3>
                      <div className={styles.ownerCard}>
                        <div className={styles.ownerAvatar}>{owner.name[0]}</div>
                        <div>
                          <span className={styles.ownerNameText}>{owner.name}</span>
                          <span className={styles.ownerIdText}>ID: {owner.id} • {owner.email}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Review Queue Tab */}
              {activeTab === 'review' && (
                <>
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Case Review Status</h3>
                    <div className={styles.verifStatusBox}>
                      <span>Current Status:</span>
                      <StatusBadge status={documentItem.status} />
                    </div>

                    {isPending ? (
                      <div className={styles.reviewBtnRow}>
                        <button className={`${styles.reviewBtn} ${styles.btnApprove}`} onClick={() => onApprove(documentItem.id)}>
                          Approve Document
                        </button>
                        <button className={`${styles.reviewBtn} ${styles.btnReject}`} onClick={() => onReject(documentItem.id)}>
                          Reject Document
                        </button>
                      </div>
                    ) : (
                      <p className={styles.completedReviewText}>
                        This document has already been audited. Status is marked as <strong>{documentItem.status}</strong>.
                      </p>
                    )}
                  </div>

                  {/* Assign auditor officer */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Assign Audit Officer</h3>
                    <select
                      className={styles.select}
                      value={assignedOfficerId}
                      onChange={handleAssignOfficerChange}
                    >
                      <option value="">Unassigned</option>
                      {officers.map(o => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Review Comments */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Review comments</h3>
                    <form onSubmit={handleCommentsSubmit} className={styles.commentsForm}>
                      <textarea
                        value={comments}
                        onChange={e => setComments(e.target.value)}
                        placeholder="Leave registry notes or rejection reasons here..."
                        rows="4"
                      />
                      <button type="submit" className={styles.saveCommentsBtn}>
                        Save Comments
                      </button>
                    </form>
                  </div>
                </>
              )}

              {/* Version History Tab */}
              {activeTab === 'versions' && (
                <div className={styles.timeline}>
                  {versions.map((v, vi) => (
                    <div key={vi} className={styles.timelineItem}>
                      <div className={styles.timelineDot} />
                      <div className={styles.timelineContent}>
                        <span className={styles.timelineDate}>{new Date(v.date).toLocaleString()}</span>
                        <p className={styles.timelineTitle}>Version {v.version}</p>
                        <p className={styles.timelineDesc}>Uploaded by {v.uploader} ({v.changes})</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Audit Trail Tab */}
              {activeTab === 'audit' && (
                <div className={styles.auditList}>
                  {auditLogs.map((log, li) => (
                    <div key={li} className={styles.auditRow}>
                      <div className={styles.auditMeta}>
                        <span className={styles.auditAction}>{log.action}</span>
                        <span className={styles.auditDate}>{log.date} by {log.user}</span>
                      </div>
                      <p className={styles.auditDesc}>{log.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DocumentDrawer;
