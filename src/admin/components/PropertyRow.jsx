import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './PropertyRow.module.css';

function getTrustScoreColor(score) {
  if (score >= 80) return styles.scoreGreen;
  if (score >= 50) return styles.scoreYellow;
  return styles.scoreRed;
}

function getInsuranceStatusStyle(status) {
  if (status === 'active') return `${styles.insurancePill} ${styles.insActive}`;
  if (status === 'expired') return `${styles.insurancePill} ${styles.insExpired}`;
  return `${styles.insurancePill} ${styles.insNone}`;
}

function PropertyRow({ property, onView, onEdit, onAssignVerification, onViewDocuments, onViewTrustScore, onViewInsurance, onArchive, onDelete }) {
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
    callback(property);
    setShowDropdown(false);
  };

  const formattedValue = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0
  }).format((property.estimatedValue ?? property.price ?? 0));

  return (
    <tr className={styles.row}>
      {/* Property ID */}
      <td className={styles.idCell}>
        <span className={styles.propertyId}>{property.id}</span>
      </td>

      {/* Property Image */}
      <td className={styles.imageCell}>
        <img
          src={property.images?.[0] || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=120&q=80'}
          alt={property.title}
          className={styles.thumbnail}
          onClick={() => onView(property)}
        />
      </td>

      {/* Property Name */}
      <td className={styles.titleCell}>
        <button className={styles.titleBtn} onClick={() => onView(property)}>
          <span className={styles.titleText}>{property.title}</span>
          <span className={styles.valueText}>{formattedValue}</span>
        </button>
      </td>

      {/* Address */}
      <td className={styles.addressCell}>
        <span className={styles.address}>{(property.streetAddress || property.address)}</span>
      </td>

      {/* Owner */}
      <td className={styles.ownerCell}>
        <span className={styles.ownerName}>{property.ownerName}</span>
        <span className={styles.ownerId}>#{property.ownerId}</span>
      </td>

      {/* Property Type */}
      <td className={styles.typeCell}>
        <span className={`${styles.typeBadge} ${styles[property.type || property.propertyType] || ''}`}>
          {(() => {
            const typeStr = property.type || property.propertyType || 'unknown';
            if (typeof typeStr !== 'string') return 'Unknown';
            return typeStr.charAt(0).toUpperCase() + typeStr.slice(1);
          })()}
        </span>
      </td>

      {/* Verification Status */}
      <td>
        <StatusBadge status={property.status} />
      </td>

      {/* Trust Score */}
      <td>
        <span className={`${styles.trustScoreBadge} ${getTrustScoreColor(property.trustScore)}`}>
          {property.trustScore || '—'}
        </span>
      </td>

      {/* Insurance Status */}
      <td>
        <span className={getInsuranceStatusStyle(property.insuranceStatus)}>
          {property.insuranceStatus === 'active' ? 'Active' : property.insuranceStatus === 'expired' ? 'Expired' : 'None'}
        </span>
      </td>

      {/* Date Registered */}
      <td className={styles.dateCell}>
        {new Date(property.createdDate).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Property actions"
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

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onEdit)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit Property
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onAssignVerification)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <polyline points="16 11 18 13 22 9"/>
                </svg>
                Assign Verification
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onViewDocuments)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                View Documents
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onViewTrustScore)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                View Trust Score
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onViewInsurance)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                View Insurance
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onArchive)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 8v13H3V8M1 3h22v5H1z"/>
                  <line x1="10" y1="12" x2="14" y2="12"/>
                </svg>
                Archive Property
              </button>

              <div className={styles.divider} />

              <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onDelete)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6M14 11v6"/>
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
                Delete Property
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default PropertyRow;
