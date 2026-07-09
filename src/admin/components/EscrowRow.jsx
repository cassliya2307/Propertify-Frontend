import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './EscrowRow.module.css';

function EscrowRow({
  escrow,
  onView,
  onRelease,
  onDispute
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
    callback(escrow);
    setShowDropdown(false);
  };

  const isHeld = escrow.status === 'held';

  return (
    <tr className={styles.row}>
      {/* Escrow ID */}
      <td className={styles.idCell}>
        <button className={styles.idBtn} onClick={() => onView(escrow)}>
          {escrow.id}
        </button>
      </td>

      {/* Property */}
      <td className={styles.propertyCell}>
        <span className={styles.propName}>{escrow.propertyName}</span>
        <span className={styles.propId}>#{escrow.propertyId}</span>
      </td>

      {/* Buyer */}
      <td className={styles.userCell}>
        <span className={styles.userName}>{escrow.buyerName}</span>
        <span className={styles.userId}>ID: {escrow.buyerId}</span>
      </td>

      {/* Seller */}
      <td className={styles.userCell}>
        <span className={styles.userName}>{escrow.sellerName}</span>
        <span className={styles.userId}>ID: {escrow.sellerId}</span>
      </td>

      {/* Amount Held */}
      <td className={styles.amountCell}>
        ₦{Number(escrow.amount).toLocaleString()}
      </td>

      {/* Release Status */}
      <td>
        <StatusBadge status={escrow.status} />
      </td>

      {/* Release Date */}
      <td className={styles.dateCell}>
        {new Date(escrow.releaseDate).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Escrow vault actions"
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
                View Conditions
              </button>

              {isHeld && (
                <>
                  <div className={styles.divider} />
                  <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onRelease)} style={{ color: '#16A34A' }}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Release Funds
                  </button>
                  <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onDispute)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    Flag Dispute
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

export default EscrowRow;
