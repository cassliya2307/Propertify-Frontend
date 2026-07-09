import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import styles from './DocumentRow.module.css';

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

function getDocIcon(type) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" className={styles.typeIcon}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
    </svg>
  );
}

function DocumentRow({
  documentItem,
  onView,
  onDownload,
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
    callback(documentItem);
    setShowDropdown(false);
  };

  const isPending = documentItem.status === 'pending';

  return (
    <tr className={styles.row}>
      {/* ID */}
      <td className={styles.idCell}>
        <button className={styles.idBtn} onClick={() => onView(documentItem)}>
          {documentItem.id}
        </button>
      </td>

      {/* Preview Thumbnail */}
      <td className={styles.previewCell}>
        <div className={styles.previewBox} onClick={() => onView(documentItem)}>
          {getDocIcon(documentItem.type)}
        </div>
      </td>

      {/* Name */}
      <td className={styles.nameCell}>
        <button className={styles.nameBtn} onClick={() => onView(documentItem)}>
          <span className={styles.docTitle}>{documentItem.title}</span>
          <span className={styles.docNum}>{documentItem.docNumber || 'DOC-NUM-RAW'}</span>
        </button>
      </td>

      {/* Property */}
      <td className={styles.propertyCell}>
        <span className={styles.propName}>Property ID</span>
        <span className={styles.propId}>#{documentItem.propertyId}</span>
      </td>

      {/* Owner */}
      <td className={styles.ownerCell}>
        <span className={styles.ownerId}>#{documentItem.uploadedBy || 'Owner'}</span>
      </td>

      {/* Doc Type */}
      <td className={styles.typeCell}>
        <span className={styles.typeLabel}>
          {TYPE_LABELS[documentItem.type] || documentItem.type}
        </span>
      </td>

      {/* Status */}
      <td>
        <StatusBadge status={documentItem.status} />
      </td>

      {/* Uploaded By */}
      <td className={styles.uploadedByCell}>
        <span className={styles.roleTag}>Registry Owner</span>
      </td>

      {/* Upload Date */}
      <td className={styles.dateCell}>
        {new Date(documentItem.uploadedAt).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Document actions"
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

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onDownload)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download File
              </button>

              {isPending && (
                <>
                  <div className={styles.divider} />
                  <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onApprove)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#16A34A' }}>
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Approve Document
                  </button>
                  <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onReject)}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#DC2626' }}>
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    Reject Document
                  </button>
                </>
              )}

              <div className={styles.divider} />
              <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onDelete)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                </svg>
                Delete File
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default DocumentRow;
