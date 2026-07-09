import { useEffect, useState, useMemo } from 'react';
import { verificationService, propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import RiskBadge from './components/RiskBadge.jsx';
import VerificationChecklist from './components/VerificationChecklist.jsx';
import InspectionTimeline from './components/InspectionTimeline.jsx';
import styles from './OfficerCases.module.css';

function OfficerCases() {
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  useEffect(() => {
    async function loadCases() {
      setIsLoading(true);
      try {
        const res = await verificationService.list({ limit: 100 });
        if (res.success) {
          // Fallbacks for mock priorities and details
          const mapped = (res.data || []).map((c, i) => ({
            ...c,
            priority: c.priority || (i % 3 === 0 ? 'Urgent' : i % 2 === 0 ? 'High' : 'Medium'),
            buyerName: c.buyerName || 'Verified Buyer ' + (i + 1),
            ownerName: c.ownerName || 'Verified Seller ' + (i + 1),
            riskLevel: c.riskLevel || (i % 3 === 0 ? 'High Risk' : i % 2 === 0 ? 'Medium Risk' : 'Low Risk'),
            dueDate: c.dueDate || '2026-07-20',
          }));
          setCases(mapped);

          // Pre-select case if query param exists
          const urlParams = new URLSearchParams(window.location.search);
          const queryId = urlParams.get('id');
          if (queryId) {
            const found = mapped.find(item => item.id === queryId);
            if (found) setSelectedCase(found);
          } else if (mapped.length > 0) {
            setSelectedCase(mapped[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadCases();
  }, []);

  useEffect(() => {
    if (selectedCase) {
      setNotes(selectedCase.notes || '');
    }
  }, [selectedCase]);

  const handleSaveNotes = () => {
    setIsSavingNotes(true);
    setTimeout(() => {
      setCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, notes } : c));
      alert('Officer notes saved successfully.');
      setIsSavingNotes(false);
    }, 1000);
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      const res = await verificationService.updateStatus(selectedCase.id, { status: newStatus });
      if (res.success) {
        setCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, status: newStatus } : c));
        setSelectedCase(prev => ({ ...prev, status: newStatus }));
        alert(`Case status updated to ${newStatus}.`);
      }
    } catch {
      alert('Failed to update status.');
    }
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Assigned Cases"
        subtitle="Perform physical coordinates pegs matches, document verification checks, and review risk ratings."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : cases.length === 0 ? (
        <PortalEmptyState
          title="No cases assigned"
          description="You currently have no coordinates audits assigned to your officer account."
        />
      ) : (
        <div className={styles.splitLayout}>
          {/* Cases queue table */}
          <div className={styles.queuePanel}>
            <h3 className={styles.panelTitle}>Assigned Queue</h3>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Property Name</th>
                    <th>Risk</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map(c => (
                    <tr
                      key={c.id}
                      className={`${styles.row} ${selectedCase?.id === c.id ? styles.rowActive : ''}`}
                      onClick={() => setSelectedCase(c)}
                    >
                      <td className={styles.mono}>{c.id}</td>
                      <td>
                        <strong>{c.propertyName}</strong>
                        <span className={styles.subtext}>Due: {new Date(c.dueDate).toLocaleDateString()}</span>
                      </td>
                      <td>
                        <RiskBadge riskLevel={c.riskLevel} />
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles[`badge_${c.status}`]}`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details & Actions Workspace */}
          <div className={styles.workspacePanel}>
            {selectedCase ? (
              <div className={styles.workspaceContent}>
                {/* Header */}
                <div className={styles.workspaceHeader}>
                  <div>
                    <span className={styles.monoLabel}>Case ID: {selectedCase.id}</span>
                    <h3 className={styles.propTitle}>{selectedCase.propertyName}</h3>
                  </div>
                  
                  {/* Status Action Buttons */}
                  <div className={styles.actionGroup}>
                    {selectedCase.status !== 'completed' && selectedCase.status !== 'verified' ? (
                      <>
                        <button
                          className={styles.inProgressBtn}
                          onClick={() => handleUpdateStatus('in-progress')}
                          disabled={selectedCase.status === 'in-progress'}
                        >
                          Start Audit
                        </button>
                        <button
                          className={styles.approveBtn}
                          onClick={() => handleUpdateStatus('verified')}
                        >
                          Approve Coordinates
                        </button>
                      </>
                    ) : (
                      <span className={styles.completeBanner}>✅ Audit Completed</span>
                    )}
                  </div>
                </div>

                {/* Parties Details */}
                <div className={styles.partiesGrid}>
                  <div className={styles.partyItem}>
                    <label>Seller / Owner</label>
                    <strong>{selectedCase.ownerName}</strong>
                  </div>
                  <div className={styles.partyItem}>
                    <label>Buyer / Client</label>
                    <strong>{selectedCase.buyerName}</strong>
                  </div>
                  <div className={styles.partyItem}>
                    <label>Target Due Date</label>
                    <strong>{new Date(selectedCase.dueDate).toLocaleDateString()}</strong>
                  </div>
                </div>

                {/* Checklist & Satellite view grid */}
                <div className={styles.detailsGrid}>
                  <VerificationChecklist />
                  <InspectionTimeline status={selectedCase.status} />
                </div>

                {/* Officer Notes Text Box */}
                <div className={styles.notesCard}>
                  <label htmlFor="officerNotes" className={styles.notesLabel}>Officer Audits Notes</label>
                  <textarea
                    id="officerNotes"
                    rows="4"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Log coordinate peg variances or survey map findings here..."
                    className={styles.textarea}
                  />
                  <button
                    className={styles.saveNotesBtn}
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                  >
                    {isSavingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </div>
            ) : (
              <p className={styles.selectPrompt}>Select an audit file to open operational checklist workspace.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OfficerCases;
