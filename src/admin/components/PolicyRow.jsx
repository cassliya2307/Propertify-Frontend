import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './PolicyRow.module.css';

function PolicyRow({
  policy,
  onView,
  onRenew,
  onCancel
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
    callback(policy);
    setShowDropdown(false);
  };

  const isActive = policy.status === 'active';

  return (
    <tr className={styles.row}>
      {/* Policy ID */}
      <td className={styles.idCell}>
        <button className={styles.idBtn} onClick={() => onView(policy)}>
          {policy.id}
        </button>
      </td>

      {/* Property */}
      <td className={styles.propertyCell}>
        <span className={styles.propName}>{policy.propertyName}</span>
        <span className={styles.propId}>#{policy.propertyId}</span>
      </td>

      {/* Insured Owner */}
      <td className={styles.userCell}>
        <span className={styles.userName}>{policy.ownerName}</span>
        <span className={styles.userId}>ID: {policy.userId || 'USR-OWNER'}</span>
      </td>

      {/* Provider */}
      <td className={styles.providerCell}>
        {policy.provider || 'Leadway Assurance PLC'}
      </td>

      {/* Coverage Limit */}
      <td className={styles.amountCell}>
        ₦{Number(policy.coverageAmount || 0).toLocaleString()}
      </td>

      {/* Premium */}
      <td className={styles.amountCell}>
        ₦{Number(policy.premiumAmount || 0).toLocaleString()}
      </td>

      {/* Duration */}
      <td className={styles.dateCell}>
        <span>{new Date(policy.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
        <span className={styles.dateTo}>to</span>
        <span>{new Date(policy.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
      </td>

      {/* Status */}
      <td>
        <StatusBadge status={policy.status} />
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Insurance actions"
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
                View Details
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onRenew)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                </svg>
                Renew Policy
              </button>

              {isActive && (
                <>
                  <div className={styles.divider} />
                  <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onCancel)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    Cancel Coverage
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

export default PolicyRow;
