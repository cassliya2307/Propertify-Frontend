import { useState, useEffect, useCallback } from 'react';
import { propertiesService, documentsService, trustScoreService, insuranceService, usersService } from '../../services/index.js';
import StatusBadge from './StatusBadge.jsx';
import styles from './VerificationDrawer.module.css';

const STAGE_LABELS = {
  submitted: 'Property Submitted',
  assigned: 'Officer Assigned',
  survey: 'Site Survey',
  registry: 'Registry Check',
  legal: 'Legal Review',
  trust: 'Trust Score Audit',
  insurance: 'Insurance Review',
  approval: 'Final Approval',
  completed: 'Certificate Generated'
};

const STAGES_ORDER = [
  'submitted',
  'assigned',
  'survey',
  'registry',
  'legal',
  'trust',
  'insurance',
  'approval',
  'completed'
];

function getStageIndex(stage) {
  return STAGES_ORDER.indexOf(stage);
}

function VerificationDrawer({
  verification,
  onClose,
  onAssignOfficer,
  onChangePriority,
  onTogglePause,
  onEscalate,
  onApprove,
  onReject,
  onAddLog
}) {
  const [property, setProperty] = useState(null);
  const [docs, setDocs] = useState([]);
  const [trust, setTrust] = useState(null);
  const [insurance, setInsurance] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [activeTab, setActiveTab] = useState('property');
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingAction, setIsSavingAction] = useState(false);
  const [requestDocNotes, setRequestDocNotes] = useState('');
  const [showRequestDocForm, setShowRequestDocForm] = useState(false);

  const loadAllDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Load property details
      const propRes = await propertiesService.getById(verification.propertyId);
      if (propRes.success) setProperty(propRes.data);

      // 2. Load documents
      const docsRes = await documentsService.list({ propertyId: verification.propertyId });
      if (docsRes.success) setDocs(docsRes.data || []);

      // 3. Load trust score
      const trustRes = await trustScoreService.getById(verification.propertyId);
      if (trustRes.success) setTrust(trustRes.data);

      // 4. Load insurance details
      const insRes = await insuranceService.list({ propertyId: verification.propertyId });
      if (insRes.success) setInsurance(insRes.data || []);

      // 5. Load officers list
      const offRes = await usersService.getUsers({ role: 'officer', limit: 100 });
      if (offRes.success) setOfficers(offRes.data || []);

    } catch (err) {
      console.error('Error loading verification case details:', err);
    } finally {
      setIsLoading(false);
    }
  }, [verification.propertyId]);

  useEffect(() => {
    loadAllDetails();
  }, [loadAllDetails]);

  const currentStageIndex = getStageIndex(verification.stage);
  const isCompleted = verification.status === 'completed' || verification.status === 'approved';
  const isRejected = verification.status === 'rejected';

  // Audit Logs simulation
  const auditLogs = useMemo(() => {
    const logs = [
      { action: 'Case Initialized', user: 'System Auto-Trigger', date: verification.date, notes: 'Property submission received, workflow initial stage.' }
    ];
    if (verification.officerName) {
      logs.push({ action: 'Officer Assigned', user: 'Admin Portal', date: verification.date, notes: `Case delegated to officer: ${verification.officerName}` });
    }
    if (currentStageIndex >= 2) {
      logs.push({ action: 'Site Survey Complete', user: verification.officerName || 'Sarah Williams', date: verification.date, notes: 'Survey checklist submitted, GPS verified on site.' });
    }
    if (currentStageIndex >= 3) {
      logs.push({ action: 'Registry Verification Complete', user: verification.officerName || 'Sarah Williams', date: verification.date, notes: 'Ownership title deed matched with State Land Registry.' });
    }
    if (currentStageIndex >= 4) {
      logs.push({ action: 'Legal Review Cleared', user: 'Legal Counsel Team', date: verification.date, notes: 'No boundary encumbrances or litigation risks found.' });
    }
    if (verification.status === 'escalated') {
      logs.push({ action: 'Case Escalated', user: 'Admin Portal', date: new Date().toISOString().split('T')[0], notes: 'High priority flag raised for registry discrepancy review.' });
    }
    if (verification.status === 'paused') {
      logs.push({ action: 'Case Paused', user: 'Admin Portal', date: new Date().toISOString().split('T')[0], notes: 'Verification temporarily halted pending owner documents.' });
    }
    if (isCompleted) {
      logs.push({ action: 'Verification Approved', user: 'Admin Portal', date: new Date().toISOString().split('T')[0], notes: 'All checklist stages verified. Certificate generated.' });
    }
    if (isRejected) {
      logs.push({ action: 'Verification Rejected', user: 'Admin Portal', date: new Date().toISOString().split('T')[0], notes: 'Case rejected. Discrepancy flags remains open.' });
    }
    return logs.reverse();
  }, [verification, currentStageIndex, isCompleted, isRejected]);

  const handleRequestDocSubmit = (e) => {
    e.preventDefault();
    if (!requestDocNotes.trim()) return;
    onAddLog(verification.id, {
      action: 'Additional Documents Requested',
      user: 'Admin Portal',
      notes: `Requested document detail: ${requestDocNotes}`
    });
    setRequestDocNotes('');
    setShowRequestDocForm(false);
    alert('Mock notification: Additional documents request notification sent to property owner.');
  };

  const getStageStatus = (stageName, index) => {
    if (isRejected && index >= currentStageIndex) return 'rejected';
    if (currentStageIndex > index) return 'completed';
    if (currentStageIndex === index) {
      if (verification.status === 'paused') return 'paused';
      if (verification.status === 'escalated') return 'escalated';
      return 'in-progress';
    }
    return 'pending';
  };

  const getStageStatusBadge = (stageStatus) => {
    if (stageStatus === 'completed') return <span className={`${styles.dot} ${styles.dotGreen}`} />;
    if (stageStatus === 'in-progress') return <span className={`${styles.dot} ${styles.dotBlue}`} />;
    if (stageStatus === 'paused') return <span className={`${styles.dot} ${styles.dotYellow}`} />;
    if (stageStatus === 'escalated') return <span className={`${styles.dot} ${styles.dotOrange}`} />;
    if (stageStatus === 'rejected') return <span className={`${styles.dot} ${styles.dotRed}`} />;
    return <span className={`${styles.dot} ${styles.dotGray}`} />;
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close case drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <div className={styles.headerBadgeRow}>
                <span className={styles.caseId}>{verification.id}</span>
                <span className={`${styles.prioTag} ${styles[verification.priority]}`}>
                  {verification.priority} Priority
                </span>
                <StatusBadge status={verification.status} />
              </div>
              <h2 className={styles.title}>{verification.propertyName}</h2>
            </div>
          </div>
          <button className={styles.closePanelBtn} onClick={onClose}>Close panel</button>
        </div>

        {/* Dynamic Actions Ribbon */}
        <div className={styles.actionsBar}>
          <div className={styles.actionGroup}>
            {/* Assign/Reassign */}
            <div className={styles.actionSelectWrapper}>
              <label>Officer</label>
              <select
                value={verification.officerId || ''}
                onChange={e => {
                  const off = officers.find(o => o.id === e.target.value);
                  if (off) onAssignOfficer(verification.id, { officerId: off.id, officerName: off.name });
                }}
              >
                <option value="">Unassigned</option>
                {officers.map(o => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className={styles.actionSelectWrapper}>
              <label>Priority</label>
              <select
                value={verification.priority}
                onChange={e => onChangePriority(verification.id, e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className={styles.actionBtnGroup}>
            <button className={styles.actionBtn} onClick={() => onTogglePause(verification.id)}>
              {verification.status === 'paused' ? 'Resume' : 'Pause'}
            </button>
            <button className={styles.actionBtn} onClick={() => onEscalate(verification.id)} disabled={verification.status === 'escalated'}>
              Escalate
            </button>
            <button className={styles.actionBtn} onClick={() => setShowRequestDocForm(!showRequestDocForm)}>
              Req Docs
            </button>

            {!isCompleted && !isRejected && (
              <>
                <button className={`${styles.actionBtn} ${styles.btnApprove}`} onClick={() => onApprove(verification.id)}>
                  Approve Case
                </button>
                <button className={`${styles.actionBtn} ${styles.btnReject}`} onClick={() => onReject(verification.id)}>
                  Reject Case
                </button>
              </>
            )}
          </div>
        </div>

        {/* Scroll Content Layout */}
        <div className={styles.layout}>
          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading verification case details...</p>
            </div>
          ) : (
            <>
              {/* Left Column: Timeline Workflow */}
              <div className={styles.leftCol}>
                <h3 className={styles.colTitle}>Workflow Progress Checklist</h3>
                
                {showRequestDocForm && (
                  <form onSubmit={handleRequestDocSubmit} className={styles.requestDocForm}>
                    <h4>Request Additional Documents</h4>
                    <textarea
                      placeholder="Specify required papers (e.g. Original Tax Clearance Certificate)..."
                      value={requestDocNotes}
                      onChange={e => setRequestDocNotes(e.target.value)}
                      required
                      rows="3"
                    />
                    <div className={styles.formActions}>
                      <button type="button" onClick={() => setShowRequestDocForm(false)}>Cancel</button>
                      <button type="submit">Send Request</button>
                    </div>
                  </form>
                )}

                <div className={styles.timeline}>
                  {STAGES_ORDER.map((stageKey, idx) => {
                    const stageStatus = getStageStatus(stageKey, idx);
                    return (
                      <div key={stageKey} className={`${styles.timelineItem} ${styles[stageStatus]}`}>
                        <div className={styles.timelineIndicator}>
                          {getStageStatusBadge(stageStatus)}
                          <div className={styles.timelineLine} />
                        </div>
                        <div className={styles.timelineContent}>
                          <span className={styles.timelineLabel}>{STAGE_LABELS[stageKey]}</span>
                          <span className={styles.timelineState} style={{ textTransform: 'capitalize' }}>
                            {stageStatus === 'completed' ? 'Cleared' : stageStatus === 'in-progress' ? 'Active Step' : stageStatus}
                          </span>
                          {idx === 0 && (
                            <span className={styles.timelineMeta}>Submitted by Owner on {verification.date}</span>
                          )}
                          {idx === 1 && verification.officerName && (
                            <span className={styles.timelineMeta}>Assigned Officer: {verification.officerName}</span>
                          )}
                          {idx === 2 && currentStageIndex >= 2 && (
                            <span className={styles.timelineMeta}>GPS Coordinates: {property?.gps || 'Pending'}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Case Tabs Details */}
              <div className={styles.rightCol}>
                <div className={styles.tabsHeader}>
                  <button className={activeTab === 'property' ? styles.tabActive : ''} onClick={() => setActiveTab('property')}>Property Info</button>
                  <button className={activeTab === 'survey' ? styles.tabActive : ''} onClick={() => setActiveTab('survey')}>Site Survey</button>
                  <button className={activeTab === 'registry' ? styles.tabActive : ''} onClick={() => setActiveTab('registry')}>Registry</button>
                  <button className={activeTab === 'legal' ? styles.tabActive : ''} onClick={() => setActiveTab('legal')}>Legal</button>
                  <button className={activeTab === 'trust' ? styles.tabActive : ''} onClick={() => setActiveTab('trust')}>Risk & Trust</button>
                  <button className={activeTab === 'logs' ? styles.tabActive : ''} onClick={() => setActiveTab('logs')}>Audit Logs ({auditLogs.length})</button>
                </div>

                <div className={styles.tabPanel}>
                  {/* Property Tab */}
                  {activeTab === 'property' && property && (
                    <div className={styles.panelContent}>
                      <img src={property.images?.[0]} alt={property.title} className={styles.panelImage} />
                      <div className={styles.detailGrid}>
                        <div>
                          <label>Valuation Estimate</label>
                          <span>₦{(property.estimatedValue ?? property.price ?? 0).toLocaleString()}</span>
                        </div>
                        <div>
                          <label>Land size</label>
                          <span>{property.size}</span>
                        </div>
                        <div>
                          <label>Property Owner</label>
                          <span>{property.ownerName} (#{property.ownerId})</span>
                        </div>
                        <div>
                          <label>GPS Location</label>
                          <span>{property.gps}</span>
                        </div>
                      </div>
                      <div>
                        <label>Registry Address</label>
                        <p className={styles.addressText}>{(property.streetAddress || property.address)}</p>
                      </div>
                      <div>
                        <label>Asset Description</label>
                        <p className={styles.descText}>{property.description}</p>
                      </div>
                    </div>
                  )}

                  {/* Site Survey Tab */}
                  {activeTab === 'survey' && (
                    <div className={styles.panelContent}>
                      <h4>Site Survey Inspection Details</h4>
                      <div className={styles.checklist}>
                        <div className={styles.checkItem}>
                          <span className={styles.checkStatus}>✓</span>
                          <span>Boundary pegs match survey plan dimensions</span>
                        </div>
                        <div className={styles.checkItem}>
                          <span className={styles.checkStatus}>✓</span>
                          <span>Structure matches building plans setbacks</span>
                        </div>
                        <div className={styles.checkItem}>
                          <span className={styles.checkStatus}>✓</span>
                          <span>Physical inspection matches registered GPS Coordinates</span>
                        </div>
                        <div className={styles.checkItem}>
                          <span className={styles.checkStatus}>✓</span>
                          <span>Inspection officer: {verification.officerName || 'Sarah Williams'}</span>
                        </div>
                      </div>
                      <div>
                        <label>Survey Inspection Comments</label>
                        <p className={styles.descText}>
                          Boundary pegs physically measured and found matching coordinate margins. Building structural alignment matches setbacks code.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Registry Tab */}
                  {activeTab === 'registry' && (
                    <div className={styles.panelContent}>
                      <h4>Land Registry Ownership Match</h4>
                      <div className={styles.detailGrid}>
                        <div>
                          <label>Ownership status</label>
                          <span style={{ textTransform: 'capitalize' }}>{property?.ownershipStatus || 'Verified'}</span>
                        </div>
                        <div>
                          <label>Land Registry File Ref</label>
                          <span>REG-LAG-{verification.propertyId}</span>
                        </div>
                      </div>
                      <div>
                        <label>Registry Audit Findings</label>
                        <p className={styles.descText}>
                          Matched chain of ownership with the state land deeds record department. Deed of assignment stamp matches historical files back 25 years.
                        </p>
                      </div>
                      <div>
                        <label>Attached Document Files</label>
                        <div className={styles.docsLinkGrid}>
                          {docs.map(doc => (
                            <a key={doc.id} href={doc.url} target="_blank" rel="noreferrer" className={styles.docLinkCard}>
                              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                <polyline points="14 2 14 8 20 8"/>
                              </svg>
                              <span>{doc.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Legal Review Tab */}
                  {activeTab === 'legal' && (
                    <div className={styles.panelContent}>
                      <h4>Legal Advisory Review Summary</h4>
                      <div className={styles.detailGrid}>
                        <div>
                          <label>Lead Attorney</label>
                          <span>Adv. Michael Cole</span>
                        </div>
                        <div>
                          <label>Litigation check</label>
                          <span className={styles.greenText}>No active lawsuits found</span>
                        </div>
                      </div>
                      <div>
                        <label>Advisory Findings</label>
                        <p className={styles.descText}>
                          Property clear of active litigation claims, government setbacks, forest reserves, or collateralized loan encumbrances. Recommended for registry verification.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Risk & Trust Tab */}
                  {activeTab === 'trust' && (
                    <div className={styles.panelContent}>
                      <h4>Registry Trust Rating & Risk Profile</h4>
                      {trust ? (
                        <div className={styles.trustScoreCard}>
                          <div className={styles.trustScoreGauge}>
                            <span className={styles.trustVal}>{trust.score}</span>
                            <span className={styles.trustLevel}>{trust.level}</span>
                          </div>
                          <div className={styles.trustFactors}>
                            {trust.factors.map((fact, fi) => (
                              <div key={fi} className={styles.factorRow}>
                                <div>
                                  <strong>{fact.name}</strong>
                                  <p>{fact.description}</p>
                                </div>
                                <span className={styles.factorScore}>{fact.score}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p>No Trust Score indicators initialized.</p>
                      )}

                      <h4>Insurance Eligibility Scope</h4>
                      {insurance.length === 0 ? (
                        <div className={styles.eligibleBox}>
                          <span className={styles.greenText}>✓ Eligible for AXA premium policy underwriting</span>
                          <p>Property satisfies maximum risk threshold criteria for immediate premium coverage.</p>
                        </div>
                      ) : (
                        insurance.map(pol => (
                          <div key={pol.id} className={styles.eligibleBox}>
                            <span>Active Policy: {pol.policyNumber}</span>
                            <p>Premium: ₦{pol.premiumAmount.toLocaleString()} • Coverage: ₦{pol.coverageAmount.toLocaleString()}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Audit Logs Tab */}
                  {activeTab === 'logs' && (
                    <div className={styles.panelContent}>
                      <h4>Case Audit Logs Timeline</h4>
                      <div className={styles.logsTimeline}>
                        {auditLogs.map((log, li) => (
                          <div key={li} className={styles.logRow}>
                            <div className={styles.logMeta}>
                              <span className={styles.logAction}>{log.action}</span>
                              <span className={styles.logDate}>{log.date} by {log.user}</span>
                            </div>
                            <p className={styles.logNotes}>{log.notes}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default VerificationDrawer;
