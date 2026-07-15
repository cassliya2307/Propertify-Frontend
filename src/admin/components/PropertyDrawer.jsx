import { useState, useEffect, useCallback } from 'react';
import { documentsService, verificationService, trustScoreService, insuranceService, claimsService } from '../../services/index.js';
import StatusBadge from './StatusBadge.jsx';
import styles from './PropertyDrawer.module.css';

function getInitials(name = '') {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

function getAvatarColor(name = '') {
  const colors = ['#2D6A4F','#2563EB','#7C3AED','#EA580C','#0891B2','#BE185D','#16A34A','#B45309'];
  let hash = 0;
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function PropertyDrawer({ property, onClose, onEdit, onDelete, initialTab = 'overview' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [docs, setDocs] = useState([]);
  const [verif, setVerif] = useState(null);
  const [trust, setTrust] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [claimsList, setClaimsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadDocType, setUploadDocType] = useState('title-deed');

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch documents
      const docsRes = await documentsService.list({ propertyId: property.id });
      if (docsRes.success) setDocs(docsRes.data || []);

      // 2. Fetch verification
      const verifRes = await verificationService.list({ limit: 100 });
      if (verifRes.success) {
        const found = (verifRes.data || []).find(v => v.propertyId === property.id);
        setVerif(found || null);
      }

      // 3. Fetch trust score
      const scoreRes = await trustScoreService.getById(property.id);
      if (scoreRes.success) setTrust(scoreRes.data || null);

      // 4. Fetch insurance
      const insRes = await insuranceService.list({ propertyId: property.id });
      if (insRes.success) setPolicies(insRes.data || []);

      // 5. Fetch claims
      const claimsRes = await claimsService.list({ propertyId: property.id });
      if (claimsRes.success) setClaimsList(claimsRes.data || []);

    } catch (err) {
      console.error('Error loading property details drawer:', err);
    } finally {
      setIsLoading(false);
    }
  }, [property.id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  // Sync tab if prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleUploadDoc = async (typeLabel, typeCode) => {
    setIsUploading(true);
    try {
      const payload = {
        title: `${typeLabel} - ${property.title}`,
        type: typeCode,
        url: `/mock/docs/${typeCode}-${property.id}.pdf`,
        propertyId: property.id,
        uploadedBy: property.ownerId,
        sizeBytes: 1572864 + Math.floor(Math.random() * 2000000),
        status: 'pending',
      };
      const res = await documentsService.upload(payload);
      if (res.success) {
        // Refresh documents
        const docsRes = await documentsService.list({ propertyId: property.id });
        if (docsRes.success) setDocs(docsRes.data || []);
      }
    } catch (err) {
      alert('Failed to upload document');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDoc = async (docId) => {
    if (!confirm('Are you sure you want to remove this document?')) return;
    try {
      const res = await documentsService.delete(docId);
      if (res.success) {
        // Refresh documents
        const docsRes = await documentsService.list({ propertyId: property.id });
        if (docsRes.success) setDocs(docsRes.data || []);
      }
    } catch (err) {
      alert('Failed to delete document');
    }
  };

  const handleRecalculateTrust = async () => {
    try {
      const res = await trustScoreService.recalculate(property.id);
      if (res.success) {
        // Refresh trust details
        const scoreRes = await trustScoreService.getById(property.id);
        if (scoreRes.success) setTrust(scoreRes.data || null);
      }
    } catch (err) {
      alert('Failed to recalculate trust score');
    }
  };

  const formattedPrice = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0
  }).format((property.estimatedValue ?? property.price ?? 0));

  const getDocByType = (type) => docs.find(d => d.type === type);

  const docRequiredTypes = [
    { label: 'Title Deed', type: 'title-deed' },
    { label: 'Survey Plan', type: 'survey-plan' },
    { label: 'Certificate of Occupancy', type: 'coo' },
    { label: 'Tax Clearance', type: 'tax-clearance' },
    { label: 'Building Approval', type: 'building-approval' }
  ];

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Drawer Header */}
        <div className={styles.header}>
          <div className={styles.headerTitleArea}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <span className={styles.propIdTag}>{property.id}</span>
              <h2 className={styles.title}>{property.title}</h2>
            </div>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.editBtn} onClick={() => onEdit(property)}>Edit</button>
            <button className={styles.deleteBtn} onClick={() => onDelete(property)}>Delete</button>
          </div>
        </div>

        {/* Tab Links */}
        <div className={styles.tabs}>
          <button className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabActive : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={`${styles.tabBtn} ${activeTab === 'documents' ? styles.tabActive : ''}`} onClick={() => setActiveTab('documents')}>Documents ({docs.length})</button>
          <button className={`${styles.tabBtn} ${activeTab === 'verification' ? styles.tabActive : ''}`} onClick={() => setActiveTab('verification')}>Verification</button>
          <button className={`${styles.tabBtn} ${activeTab === 'trust' ? styles.tabActive : ''}`} onClick={() => setActiveTab('trust')}>Trust & Insurance</button>
          <button className={`${styles.tabBtn} ${activeTab === 'history' ? styles.tabActive : ''}`} onClick={() => setActiveTab('history')}>Ownership & Logs</button>
        </div>

        {/* Scroll Content */}
        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading property details...</p>
            </div>
          ) : (
            <>
              {/* ─── OVERVIEW TAB ─── */}
              {activeTab === 'overview' && (
                <div className={styles.tabContent}>
                  {/* Property Image Gallery */}
                  <div className={styles.gallery}>
                    <img src={property.images?.[0]} alt={property.title} className={styles.mainImage} />
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Asset Metrics</h3>
                    <div className={styles.metricsGrid}>
                      <div className={styles.metricCard}>
                        <span className={styles.metricLabel}>Value Valuation</span>
                        <span className={styles.metricValue}>{formattedPrice}</span>
                      </div>
                      <div className={styles.metricCard}>
                        <span className={styles.metricLabel}>Land Size</span>
                        <span className={styles.metricValue}>{property.size}</span>
                      </div>
                      <div className={styles.metricCard}>
                        <span className={styles.metricLabel}>Property Type</span>
                        <span className={styles.metricValue} style={{ textTransform: 'capitalize' }}>{property.type}</span>
                      </div>
                      <div className={styles.metricCard}>
                        <span className={styles.metricLabel}>GPS Coordinates</span>
                        <span className={styles.metricValue}>{property.gps}</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Description</h3>
                    <p className={styles.descriptionText}>{property.description}</p>
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Owner Information</h3>
                    <div className={styles.ownerCard}>
                      <div className={styles.ownerAvatar} style={{ backgroundColor: getAvatarColor(property.ownerName) }}>
                        {getInitials(property.ownerName)}
                      </div>
                      <div>
                        <span className={styles.ownerNameText}>{property.ownerName}</span>
                        <span className={styles.ownerIdText}>Owner ID: {property.ownerId}</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Location Coordinates Map</h3>
                    <div className={styles.mapPlaceholder}>
                      <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#8A908D" strokeWidth="1.2">
                        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
                        <line x1="9" y1="3" x2="9" y2="18"/>
                        <line x1="15" y1="6" x2="15" y2="21"/>
                        <circle cx="12" cy="12" r="2" fill="currentColor"/>
                      </svg>
                      <span>Coordinates: {property.gps}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── DOCUMENTS TAB ─── */}
              {activeTab === 'documents' && (
                <div className={styles.tabContent}>
                  <h3 className={styles.sectionTitle}>Required Legal Documents</h3>
                  <div className={styles.docsList}>
                    {docRequiredTypes.map(docType => {
                      const doc = getDocByType(docType.type);
                      return (
                        <div key={docType.type} className={styles.docItem}>
                          <div className={styles.docIcon}>
                            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                              <polyline points="14 2 14 8 20 8"/>
                            </svg>
                          </div>
                          <div className={styles.docMeta}>
                            <span className={styles.docLabel}>{docType.label}</span>
                            {doc ? (
                              <>
                                <span className={styles.docName}>{doc.title}</span>
                                <span className={styles.docSize}>{(doc.sizeBytes / 1024 / 1024).toFixed(2)} MB • Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                              </>
                            ) : (
                              <span className={styles.docMissing}>Not Uploaded</span>
                            )}
                          </div>
                          <div className={styles.docActions}>
                            {doc ? (
                              <>
                                <a href={doc.url} target="_blank" rel="noreferrer" className={styles.docPreviewBtn}>Preview</a>
                                <button className={styles.docDeleteBtn} onClick={() => handleDeleteDoc(doc.id)}>Remove</button>
                              </>
                            ) : (
                              <button
                                className={styles.docUploadBtn}
                                disabled={isUploading}
                                onClick={() => handleUploadDoc(docType.label, docType.type)}
                              >
                                Upload
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ─── VERIFICATION TAB ─── */}
              {activeTab === 'verification' && (
                <div className={styles.tabContent}>
                  <h3 className={styles.sectionTitle}>Verification Status Detail</h3>
                  <div className={styles.verificationOverview}>
                    <div className={styles.verifStatusBox}>
                      <span className={styles.verifLabel}>Status:</span>
                      <StatusBadge status={property.status} />
                    </div>
                    {verif ? (
                      <>
                        <div className={styles.verifMeta}>
                          <p><strong>Verification Request ID:</strong> {verif.id}</p>
                          <p><strong>Assigned Officer:</strong> {verif.officerName} ({verif.officerId})</p>
                          <p><strong>Last Updated:</strong> {new Date(verif.date).toLocaleDateString()}</p>
                        </div>

                        <div className={styles.checksGrid}>
                          <h4 className={styles.gridTitle}>Registry Checks Checklist</h4>
                          {Object.entries(verif.checks).map(([checkName, checkVal]) => (
                            <div key={checkName} className={styles.checkRow}>
                              <span className={styles.checkName} style={{ textTransform: 'capitalize' }}>{checkName} Check</span>
                              <span className={`${styles.checkVal} ${styles[checkVal] || ''}`}>
                                {checkVal === 'verified' ? 'Pass' : checkVal === 'pending' ? 'Pending' : checkVal === 'in-review' ? 'In Review' : 'Fail'}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className={styles.notesSection}>
                          <h4>Inspector Comments / Notes</h4>
                          <div className={styles.notesBox}>{verif.notes}</div>
                        </div>
                      </>
                    ) : (
                      <div className={styles.emptyVerification}>
                        <p>No active verification requests exist for this property record.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ─── TRUST & INSURANCE TAB ─── */}
              {activeTab === 'trust' && (
                <div className={styles.tabContent}>
                  {/* Trust Score */}
                  <div className={styles.section}>
                    <div className={styles.trustHeader}>
                      <h3 className={styles.sectionTitle}>Registry Trust Score</h3>
                      <button className={styles.recalcBtn} onClick={handleRecalculateTrust}>Recalculate</button>
                    </div>
                    {trust ? (
                      <div className={styles.trustCard}>
                        <div className={styles.trustScoreGauge}>
                          <span className={styles.trustValue}>{trust.score}</span>
                          <span className={styles.trustLevel}>{trust.level}</span>
                        </div>
                        <div className={styles.trustFactors}>
                          {trust.factors.map((factor, index) => (
                            <div key={index} className={styles.factorRow}>
                              <div className={styles.factorMeta}>
                                <span className={styles.factorName}>{factor.name}</span>
                                <span className={styles.factorDesc}>{factor.description}</span>
                              </div>
                              <span className={styles.factorScore}>{factor.score}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p>Trust Score details not initialized.</p>
                    )}
                  </div>

                  {/* Insurance Policies */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Insurance Policies</h3>
                    {policies.length === 0 ? (
                      <div className={styles.emptyCard}>No active insurance policies linked to this property asset.</div>
                    ) : (
                      policies.map(pol => (
                        <div key={pol.id} className={styles.policyCard}>
                          <div className={styles.policyHeader}>
                            <span className={styles.policyNum}>{pol.policyNumber}</span>
                            <span className={styles.policyStatus}>Active</span>
                          </div>
                          <div className={styles.policyDetails}>
                            <p><strong>Provider:</strong> {pol.provider}</p>
                            <p><strong>Premium Amount:</strong> ₦{pol.premiumAmount.toLocaleString()}/year</p>
                            <p><strong>Coverage Amount:</strong> ₦{pol.coverageAmount.toLocaleString()}</p>
                            <p><strong>Valid Until:</strong> {new Date(pol.endDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Claims History */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Claims History</h3>
                    {claimsList.length === 0 ? (
                      <div className={styles.emptyCard}>No claims submitted for this property.</div>
                    ) : (
                      claimsList.map(claim => (
                        <div key={claim.id} className={styles.claimCard}>
                          <div className={styles.claimHeader}>
                            <span className={styles.claimId}>{claim.id}</span>
                            <span className={styles.claimStatus} style={{ textTransform: 'capitalize' }}>{claim.status}</span>
                          </div>
                          <div className={styles.claimDetails}>
                            <p><strong>Reason:</strong> {claim.reason}</p>
                            <p><strong>Claim Value Requested:</strong> ₦{claim.amount.toLocaleString()}</p>
                            <p><strong>Submitted Date:</strong> {new Date(claim.dateSubmitted).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ─── HISTORY & LOGS TAB ─── */}
              {activeTab === 'history' && (
                <div className={styles.tabContent}>
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Ownership & Registry Chain</h3>
                    <div className={styles.timeline}>
                      <div className={styles.timelineItem}>
                        <div className={styles.timelineDot} />
                        <div className={styles.timelineContent}>
                          <span className={styles.timelineDate}>{new Date(property.createdDate).toLocaleDateString()}</span>
                          <p className={styles.timelineTitle}>Asset Registered</p>
                          <p className={styles.timelineDesc}>Property recorded under owner <strong>{property.ownerName}</strong>.</p>
                        </div>
                      </div>
                      {verif && verif.status === 'approved' && (
                        <div className={styles.timelineItem}>
                          <div className={styles.timelineDot} />
                          <div className={styles.timelineContent}>
                            <span className={styles.timelineDate}>{new Date(verif.date).toLocaleDateString()}</span>
                            <p className={styles.timelineTitle}>Property Registry Verified</p>
                            <p className={styles.timelineDesc}>Passed survey plan audit, legal encumbrance checks and Certificate of Occupancy registry match audits.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default PropertyDrawer;
