import { useState, useEffect, useCallback, useMemo } from 'react';
import { propertiesService, usersService } from '../../services/index.js';
import StatusBadge from './StatusBadge.jsx';
import styles from './ClaimDrawer.module.css';

function ClaimDrawer({
  claim,
  onClose,
  onApprove,
  onReject,
  onUpdateStatus
}) {
  const [property, setProperty] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [assignedOfficerId, setAssignedOfficerId] = useState(claim.officerId || '');
  const [notes, setNotes] = useState(claim.notes || '');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const propRes = await propertiesService.getById(claim.propertyId);
      if (propRes.success) setProperty(propRes.data);

      const offRes = await usersService.getUsers({ role: 'officer', limit: 100 });
      if (offRes.success) setOfficers(offRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [claim]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  useEffect(() => {
    setAssignedOfficerId(claim.officerId || '');
    setNotes(claim.notes || '');
  }, [claim]);

  // Investigation Timeline Mock
  const timeline = useMemo(() => {
    const logs = [
      { step: 'Claim Submitted', time: `${claim.dateSubmitted} 08:30 AM`, desc: `Owner filed claims cover. Reason: ${claim.reason}` },
    ];
    if (claim.officerName) {
      logs.push({ step: 'Assigned to Inspector', time: `${claim.dateSubmitted} 11:15 AM`, desc: `Assigned to ${claim.officerName} for site field audit.` });
    }
    if (claim.status === 'approved' || claim.status === 'paid') {
      logs.push({ step: 'Claim Settled / Approved', time: new Date().toLocaleDateString(), desc: 'Underwriter issued coverage release settlement.' });
    }
    if (claim.status === 'rejected') {
      logs.push({ step: 'Claim Rejected', time: new Date().toLocaleDateString(), desc: `Registry rejected settlement. Reason: ${claim.notes || 'Unspecified'}` });
    }
    return logs.reverse();
  }, [claim]);

  // Evidence Photos Mock
  const evidenceFiles = useMemo(() => {
    return [
      { name: 'Incident_Report_Registry.pdf', type: 'PDF Document', size: '2.4 MB' },
      { name: 'Structural_Damage_Photo_1.jpg', type: 'Photo JPEG', size: '1.8 MB' },
    ];
  }, []);

  const handleOfficerChange = (e) => {
    const offId = e.target.value;
    setAssignedOfficerId(offId);
    const off = officers.find(o => o.id === offId);
    if (off) {
      onUpdateStatus(claim.id, claim.status, notes, off.id, off.name);
      alert(`Officer ${off.name} assigned to inspect this claim.`);
    }
  };

  const handleNotesSubmit = (e) => {
    e.preventDefault();
    const off = officers.find(o => o.id === assignedOfficerId);
    onUpdateStatus(claim.id, claim.status, notes, off?.id, off?.name);
    alert('Inspection comments saved.');
  };

  const isPending = claim.status === 'under-review' || claim.status === 'pending';

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close claims drawer">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <div className={styles.headerBadgeRow}>
                <span className={styles.clmId}>{claim.id}</span>
                <StatusBadge status={claim.status} />
              </div>
              <h2 className={styles.title}>{claim.propertyName}</h2>
            </div>
          </div>
          <button className={styles.closePanelBtn} onClick={onClose}>Close panel</button>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button className={activeTab === 'overview' ? styles.tabActive : ''} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={activeTab === 'evidence' ? styles.tabActive : ''} onClick={() => setActiveTab('evidence')}>Evidence ({evidenceFiles.length})</button>
          <button className={activeTab === 'timeline' ? styles.tabActive : ''} onClick={() => setActiveTab('timeline')}>Timeline</button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading claim details...</p>
            </div>
          ) : (
            <div className={styles.panelContent}>
              
              {activeTab === 'overview' && (
                <>
                  <div className={styles.amountCard}>
                    <span className={styles.amountLabel}>Claimed Amount</span>
                    <span className={styles.amountValue}>₦{Number(claim.amount).toLocaleString()}</span>
                    <span className={styles.amountCurrency}>Under Policy Cover: {claim.policyId}</span>
                  </div>

                  {isPending && (
                    <div className={styles.actionBtnRow}>
                      <button className={styles.approveBtn} onClick={() => onApprove(claim.id)}>
                        Approve Settlement
                      </button>
                      <button className={styles.rejectBtn} onClick={() => onReject(claim.id)}>
                        Reject Claim
                      </button>
                    </div>
                  )}

                  {/* Assign Officer */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Assign Claim Inspector</h3>
                    <select
                      className={styles.select}
                      value={assignedOfficerId}
                      onChange={handleOfficerChange}
                    >
                      <option value="">Unassigned</option>
                      {officers.map(o => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Comments */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Investigation & Underwriter Notes</h3>
                    <form onSubmit={handleNotesSubmit} className={styles.notesForm}>
                      <textarea
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        placeholder="Log inspection observations or rejection reasons..."
                        rows="4"
                      />
                      <button type="submit" className={styles.saveNotesBtn}>
                        Save Notes
                      </button>
                    </form>
                  </div>

                  {/* Linked owner details */}
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Claimant Details</h3>
                    <div className={styles.entityCard}>
                      <div className={styles.avatar}>C</div>
                      <div>
                        <span className={styles.entityName}>{claim.ownerName}</span>
                        <span className={styles.entitySub}>ID: {claim.userId || 'USR-CLAIM'}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Evidence Tab */}
              {activeTab === 'evidence' && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Filed Claim Evidence</h3>
                  <div className={styles.evidenceGrid}>
                    {evidenceFiles.map((ev, idx) => (
                      <div key={idx} className={styles.evidenceItem}>
                        <div className={styles.fileIcon}>
                          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                          </svg>
                        </div>
                        <div className={styles.fileMeta}>
                          <strong>{ev.name}</strong>
                          <span>{ev.type} • {ev.size}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline Tab */}
              {activeTab === 'timeline' && (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Audit Timeline</h3>
                  <div className={styles.timeline}>
                    {timeline.map((step, idx) => (
                      <div key={idx} className={styles.timelineItem}>
                        <div className={styles.timelineDot} />
                        <div className={styles.timelineContent}>
                          <span className={styles.timelineDate}>{step.time}</span>
                          <span className={styles.timelineTitle}>{step.step}</span>
                          <span className={styles.timelineDesc}>{step.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ClaimDrawer;
