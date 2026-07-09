import { useState, useRef, useEffect } from 'react';
import styles from './PropertyScoreRow.module.css';

function getRiskTagClass(score) {
  if (score >= 90) return `${styles.riskTag} ${styles.riskExcellent}`;
  if (score >= 80) return `${styles.riskTag} ${styles.riskLow}`;
  if (score >= 50) return `${styles.riskTag} ${styles.riskMedium}`;
  if (score >= 30) return `${styles.riskTag} ${styles.riskHigh}`;
  return `${styles.riskTag} ${styles.riskCritical}`;
}

function getRiskLabel(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Low Risk';
  if (score >= 50) return 'Medium Risk';
  if (score >= 30) return 'High Risk';
  return 'Critical';
}

function getScoreBadgeClass(score) {
  if (score >= 90) return `${styles.scoreBadge} ${styles.scoreExcellent}`;
  if (score >= 80) return `${styles.scoreBadge} ${styles.scoreLow}`;
  if (score >= 50) return `${styles.scoreBadge} ${styles.scoreMedium}`;
  if (score >= 30) return `${styles.scoreBadge} ${styles.scoreHigh}`;
  return `${styles.scoreBadge} ${styles.scoreCritical}`;
}

function PropertyScoreRow({
  scoreItem,
  onView,
  onRecalculate,
  onViewProperty,
  onViewDocuments,
  onViewVerification,
  onGeneratePDF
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
    callback(scoreItem);
    setShowDropdown(false);
  };

  // Compute mock metric indexes for breakdown
  const docCompleteness = scoreItem.score >= 80 ? 100 : (scoreItem.score >= 50 ? 80 : 50);
  const verificationProgress = ['completed', 'approved', 'verified'].includes(scoreItem.status) ? 100 : (scoreItem.status === 'rejected' ? 100 : 40);
  const ownershipConfidence = Math.min(100, scoreItem.score + 2);
  const insuranceEligibility = scoreItem.score >= 50 ? 'Eligible' : 'Ineligible';

  return (
    <tr className={styles.row}>
      {/* Property */}
      <td className={styles.propertyCell}>
        <button className={styles.propBtn} onClick={() => onView(scoreItem)}>
          <span className={styles.propName}>{scoreItem.propertyName}</span>
          <span className={styles.propId}>#{scoreItem.propertyId}</span>
        </button>
      </td>

      {/* Owner */}
      <td className={styles.ownerCell}>
        <span className={styles.ownerName}>{scoreItem.ownerName}</span>
        <span className={styles.ownerId}>#{scoreItem.ownerId}</span>
      </td>

      {/* Current Score */}
      <td className={styles.scoreCell}>
        <span className={getScoreBadgeClass(scoreItem.score)}>
          {scoreItem.score}
        </span>
      </td>

      {/* Risk Level */}
      <td>
        <span className={getRiskTagClass(scoreItem.score)}>
          {getRiskLabel(scoreItem.score)}
        </span>
      </td>

      {/* Ownership Confidence */}
      <td className={styles.metricCell}>
        <span className={styles.metricText}>{ownershipConfidence}%</span>
        <div className={styles.barContainer}>
          <div className={styles.barFill} style={{ width: `${ownershipConfidence}%`, backgroundColor: '#10B981' }} />
        </div>
      </td>

      {/* Document Completeness */}
      <td className={styles.metricCell}>
        <span className={styles.metricText}>{docCompleteness}%</span>
        <div className={styles.barContainer}>
          <div className={styles.barFill} style={{ width: `${docCompleteness}%`, backgroundColor: '#3B82F6' }} />
        </div>
      </td>

      {/* Verification Progress */}
      <td className={styles.metricCell}>
        <span className={styles.metricText}>{verificationProgress}%</span>
        <div className={styles.barContainer}>
          <div className={styles.barFill} style={{ width: `${verificationProgress}%`, backgroundColor: '#F59E0B' }} />
        </div>
      </td>

      {/* Insurance Eligibility */}
      <td>
        <span className={`${styles.insPill} ${insuranceEligibility === 'Eligible' ? styles.insEligible : styles.insIneligible}`}>
          {insuranceEligibility}
        </span>
      </td>

      {/* Last Updated */}
      <td className={styles.dateCell}>
        {new Date(scoreItem.updatedAt).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="Score actions"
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
                View Analytics
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onRecalculate)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                </svg>
                Recalculate Score
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onViewProperty)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
                View Property
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onViewDocuments)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                View Documents
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onViewVerification)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                View Verification
              </button>

              <div className={styles.divider} />
              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onGeneratePDF)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                </svg>
                Generate PDF
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default PropertyScoreRow;
