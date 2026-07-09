// ApprovalPanel.jsx — PROPERTYIFY Land Registry Portal
import React, { useState } from 'react';
import styles from './ApprovalPanel.module.css';

/* ─── SVG Icons ──────────────────────────────────────────────────────────── */
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconArrowUp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const IconFlag = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </svg>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/**
 * Maps priority string to its CSS class.
 */
const PRIORITY_CLASS_MAP = {
  high:   styles.priorityHigh,
  medium: styles.priorityMedium,
  low:    styles.priorityLow,
};

/**
 * Priority dot indicator for visual cue.
 */
const PRIORITY_DOT_MAP = {
  high:   '🔴',
  medium: '🟡',
  low:    '🟢',
};

/**
 * Formats an ISO date string to a readable format.
 */
const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

/* ─── Component ──────────────────────────────────────────────────────────── */

/**
 * ApprovalPanel
 *
 * Renders an approval workflow card for registry items (title transfers,
 * ownership updates, certificate requests, etc.) with a comment input
 * and Approve / Reject / Escalate action buttons.
 *
 * @param {{
 *   item: {
 *     id: string,
 *     title: string,
 *     type: string,
 *     description: string,
 *     submittedBy: string,
 *     submittedDate: string,
 *     priority: 'high'|'medium'|'low'
 *   },
 *   onApprove:  (id: string, comment: string) => void,
 *   onReject:   (id: string, comment: string) => void,
 *   onEscalate: (id: string, comment: string) => void,
 *   onComment:  (id: string, comment: string) => void
 * }} props
 */
const ApprovalPanel = ({
  item,
  onApprove,
  onReject,
  onEscalate,
  onComment,
}) => {
  const [comment, setComment] = useState('');

  if (!item) return null;

  const {
    id,
    title,
    type,
    description,
    submittedBy,
    submittedDate,
    priority = 'medium',
  } = item;

  const priorityClass = PRIORITY_CLASS_MAP[priority] ?? styles.priorityMedium;
  const priorityDot   = PRIORITY_DOT_MAP[priority] ?? '🟡';

  const handleCommentChange = (e) => {
    setComment(e.target.value);
    onComment?.(id, e.target.value);
  };

  const handleApprove  = () => onApprove?.(id, comment);
  const handleReject   = () => onReject?.(id, comment);
  const handleEscalate = () => onEscalate?.(id, comment);

  return (
    <article className={styles.card} aria-label={`Approval panel: ${title}`}>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.typeBadge}>{type}</span>
          <h3 className={styles.cardTitle}>{title}</h3>
        </div>

        <span
          className={`${styles.priorityTag} ${priorityClass}`}
          title={`Priority: ${priority}`}
          aria-label={`Priority: ${priority}`}
        >
          <IconFlag />
          {priorityDot} {priority.charAt(0).toUpperCase() + priority.slice(1)} Priority
        </span>
      </div>

      {/* ── Description ─────────────────────────────────────────────────── */}
      <p className={styles.desc}>{description}</p>

      {/* ── Meta Row ────────────────────────────────────────────────────── */}
      <div className={styles.metaRow}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Submitted By</span>
          <span className={styles.metaValue}>{submittedBy}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Submitted Date</span>
          <span className={styles.metaValue}>{formatDate(submittedDate)}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Item ID</span>
          <span className={styles.metaValue} style={{ fontFamily: 'monospace', fontSize: 12 }}>
            {id}
          </span>
        </div>
      </div>

      <hr className={styles.divider} />

      {/* ── Comment Box ─────────────────────────────────────────────────── */}
      <div className={styles.commentBox}>
        <label htmlFor={`comment-${id}`} className={styles.commentLabel}>
          Officer Comment
        </label>
        <textarea
          id={`comment-${id}`}
          className={styles.commentTextarea}
          value={comment}
          onChange={handleCommentChange}
          placeholder="Add a comment before approving, rejecting, or escalating this item…"
          rows={3}
          aria-label="Officer comment"
        />
      </div>

      {/* ── Action Buttons ───────────────────────────────────────────────── */}
      <div className={styles.actionRow}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnApprove}`}
          onClick={handleApprove}
          aria-label={`Approve: ${title}`}
        >
          <IconCheck />
          Approve
        </button>

        <button
          type="button"
          className={`${styles.btn} ${styles.btnReject}`}
          onClick={handleReject}
          aria-label={`Reject: ${title}`}
        >
          <IconX />
          Reject
        </button>

        <button
          type="button"
          className={`${styles.btn} ${styles.btnEscalate}`}
          onClick={handleEscalate}
          aria-label={`Escalate: ${title}`}
        >
          <IconArrowUp />
          Escalate
        </button>
      </div>
    </article>
  );
};

export default ApprovalPanel;
