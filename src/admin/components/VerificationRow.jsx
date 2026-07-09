import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './VerificationRow.module.css';

function getPriorityStyle(priority) {
  if (priority === 'critical') return `${styles.priorityBadge} ${styles.prioCritical}`;
  if (priority === 'high') return `${styles.priorityBadge} ${styles.prioHigh}`;
  if (priority === 'medium') return `${styles.priorityBadge} ${styles.prioMedium}`;
  return `${styles.priorityBadge} ${styles.prioLow}`;
}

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

function VerificationRow({
  verification,
  onView,
  onAssignOfficer,
  onChangePriority,
  onTogglePause,
  onEscalate,
  onApprove,
  onReject,
  onDelete
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (callback) => {
    callback(verification);
    setShowDropdown(false);
  };

  const isPaused = verification.status === 'paused';
  const isCompleted = verification.status === 'completed' || verification.status === 'approved';
  const isRejected = verification.status === 'rejected';

  return (
    <tr className={styles.row}>
      {/* Verification ID */}
      <td className={styles.idCell}>
        <button className={styles.idBtn} onClick={() => onView(verification)}>
          {verification.id}
        </button>
      </td>

      {/* Property */}
      <td className={styles.propertyCell}>
        <span className={styles.propName}>{verification.propertyName}</span>
        <span className={styles.propId}>#{verification.propertyId}</span>
      </td>

      {/* Owner */}
      <td className={styles.ownerCell}>
        <span className={styles.ownerName}>{verification.ownerName}</span>
        <span className={styles.ownerId}>#{verification.ownerId}</span>
      </td>

      {/* Assigned Officer */}
      <td className={styles.officerCell}>
        {verification.officerName ? (
          <>
            <span className={styles.officerNameText}>{verification.officerName}</span>
            <span className={styles.officerIdText}>#{verification.officerId}</span>
          </>
        ) : (
          <span className={styles.unassigned}>Unassigned</span>
        )}
      </td>

      {/* Current Stage */}
      <td className={styles.stageCell}>
        <span className={styles.stageText}>
          {STAGE_LABELS[verification.stage] || verification.stage}
        </span>
      </td>

      {/* Priority */}
      <td>
        <span className={getPriorityStyle(verification.priority)}>
          {verification.priority}
        </span>
      </td>

      {/* Status */}
      <td>
        <StatusBadge status={verification.status} />
      </td>

      {/* Created Date */}
      <td className={styles.dateCell}>
        {new Date(verification.date).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Due Date */}
      <td className={styles.dateCell}>
        <span className={new Date(verification.dueDate) < new Date() && !isCompleted && !isRejected ? styles.overdue : ''}>
          {new Date(verification.dueDate).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric'
          })}
        </span>
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Verification actions"
            aria-haspopup="true"
            aria-expanded={showDropdown}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="1"/>
              <circle cx="12" cy="5" r="1"/>
              <circle cx="12" cy="19" r="1"/>
            </svg>
          </button>

          {showDropdown && (
            <div className={styles.dropdownMenu} role="menu">
              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onView)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                View Workflow
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onAssignOfficer)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <polyline points="16 11 18 13 22 9"/>
                </svg>
                Reassign Officer
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onChangePriority)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
                Change Priority
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onTogglePause)}>
                {isPaused ? (
                  <>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="5 3 19 12 5 21 5 3"/>
                    </svg>
                    Resume Request
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
                    </svg>
                    Pause Request
                  </>
                )}
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onEscalate)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                Escalate Request
              </button>

              {!isCompleted && !isRejected && (
                <>
                  <div className={styles.divider} />
                  <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onApprove)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#16A34A' }}>
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Approve Case
                  </button>
                  <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onReject)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#DC2626' }}>
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    Reject Case
                  </button>
                </>
              )}

              <div className={styles.divider} />
              <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onDelete)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                </svg>
                Delete Case
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default VerificationRow;
