import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './ClaimRow.module.css';

function ClaimRow({
  claim,
  onView,
  onApprove,
  onReject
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
    callback(claim);
    setShowDropdown(false);
  };

  const isPending = claim.status === 'under-review' || claim.status === 'pending';

  return (
    <tr className={styles.row}>
      {/* Claim ID */}
      <td className={styles.idCell}>
        <button className={styles.idBtn} onClick={() => onView(claim)}>
          {claim.id}
        </button>
      </td>

      {/* Property */}
      <td className={styles.propertyCell}>
        <span className={styles.propName}>{claim.propertyName}</span>
        <span className={styles.propId}>#{claim.propertyId}</span>
      </td>

      {/* Insured Owner */}
      <td className={styles.userCell}>
        <span className={styles.userName}>{claim.ownerName}</span>
        <span className={styles.userId}>ID: {claim.userId || 'USR-INSURED'}</span>
      </td>

      {/* Policy */}
      <td className={styles.policyCell}>
        {claim.policyId}
      </td>

      {/* Claimed Amount */}
      <td className={styles.amountCell}>
        ₦{Number(claim.amount).toLocaleString()}
      </td>

      {/* Reason */}
      <td className={styles.reasonCell} title={claim.reason}>
        {claim.reason}
      </td>

      {/* Status */}
      <td>
        <StatusBadge status={claim.status} />
      </td>

      {/* Submission Date */}
      <td className={styles.dateCell}>
        {new Date(claim.dateSubmitted).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Claim actions"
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
                View Investigation
              </button>

              {isPending && (
                <>
                  <div className={styles.divider} />
                  <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onApprove)} style={{ color: '#16A34A' }}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Approve Claim
                  </button>
                  <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onReject)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    Reject Claim
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default ClaimRow;
