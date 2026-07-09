// TransferTimeline.jsx — PROPERTYIFY Land Registry Portal
import React from 'react';
import styles from './TransferTimeline.module.css';

/* ─── SVG Icons ──────────────────────────────────────────────────────────── */
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/**
 * Returns CSS classes for the circle indicator depending on step status.
 */
const circleClass = (status) => {
  switch (status) {
    case 'completed': return styles.circleCompleted;
    case 'active':    return styles.circleActive;
    default:          return styles.circlePending;
  }
};

/**
 * Returns CSS classes for the connector line depending on step status.
 */
const connectorClass = (status) => {
  switch (status) {
    case 'completed': return styles.connectorCompleted;
    case 'active':    return styles.connectorActive;
    default:          return styles.connectorPending;
  }
};

/**
 * Returns CSS classes for the status badge.
 */
const badgeClass = (status) => {
  switch (status) {
    case 'completed': return styles.badgeCompleted;
    case 'active':    return styles.badgeActive;
    default:          return styles.badgePending;
  }
};

/**
 * Returns a human-readable label for the badge.
 */
const badgeLabel = (status) => {
  switch (status) {
    case 'completed': return 'Completed';
    case 'active':    return 'In Progress';
    default:          return 'Pending';
  }
};

/**
 * Formats an ISO date string or returns a placeholder.
 */
const formatDate = (dateStr) => {
  if (!dateStr) return null;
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

/* ─── Sub-components ─────────────────────────────────────────────────────── */

/**
 * CircleIndicator — renders the colored dot/icon for each step.
 */
const CircleIndicator = ({ status }) => (
  <div className={`${styles.circle} ${circleClass(status)}`} aria-hidden="true">
    {status === 'completed' && (
      <span className={styles.checkIcon}>
        <IconCheck />
      </span>
    )}
    {status === 'active' && <span className={styles.dotActive} />}
    {status === 'pending' && <span className={styles.dotPending} />}
  </div>
);

/**
 * TimelineStep — renders a single row in the transfer timeline.
 */
const TimelineStep = ({ step, isLast }) => {
  const { label, status, date } = step;
  const formattedDate = formatDate(date);

  return (
    <div className={styles.step}>
      {/* Left column: circle + connector */}
      <div className={styles.indicatorCol}>
        <CircleIndicator status={status} />
        {!isLast && (
          <div className={`${styles.connector} ${connectorClass(status)}`} aria-hidden="true" />
        )}
      </div>

      {/* Right column: step details */}
      <div className={styles.content}>
        <div className={styles.contentLeft}>
          <p
            className={`${styles.stepLabel} ${
              status === 'pending' ? styles.stepLabelPending : ''
            }`}
          >
            {label}
          </p>
          {formattedDate ? (
            <span className={styles.stepDate}>{formattedDate}</span>
          ) : (
            <span className={styles.stepDateEmpty}>Date not set</span>
          )}
        </div>

        <span
          className={`${styles.stepBadge} ${badgeClass(status)}`}
          role="status"
          aria-label={`Step status: ${badgeLabel(status)}`}
        >
          {badgeLabel(status)}
        </span>
      </div>
    </div>
  );
};

/* ─── Main Component ─────────────────────────────────────────────────────── */

/**
 * TransferTimeline
 *
 * Renders a vertical step-by-step transfer process timeline showing
 * buyer, seller, lawyer, and officer information alongside transfer stages.
 *
 * @param {{ transfer: {
 *   id: string,
 *   buyer: string,
 *   seller: string,
 *   lawyer: string,
 *   officer: string,
 *   steps: Array<{ label: string, status: 'completed'|'active'|'pending', date: string }>
 * }}} props
 */
const TransferTimeline = ({ transfer }) => {
  if (!transfer) return null;

  const { buyer, seller, lawyer, officer, steps = [] } = transfer;

  return (
    <div className={styles.timeline} aria-label="Property Transfer Timeline">
      {/* ── Participants ────────────────────────────────────────────────── */}
      <div className={styles.participants} aria-label="Transfer participants">
        {buyer && (
          <div className={styles.participant}>
            <span className={styles.participantLabel}>Buyer</span>
            <span className={styles.participantName}>{buyer}</span>
          </div>
        )}
        {seller && (
          <div className={styles.participant}>
            <span className={styles.participantLabel}>Seller</span>
            <span className={styles.participantName}>{seller}</span>
          </div>
        )}
        {lawyer && (
          <div className={styles.participant}>
            <span className={styles.participantLabel}>Lawyer</span>
            <span className={styles.participantName}>{lawyer}</span>
          </div>
        )}
        {officer && (
          <div className={styles.participant}>
            <span className={styles.participantLabel}>Registry Officer</span>
            <span className={styles.participantName}>{officer}</span>
          </div>
        )}
      </div>

      {/* ── Steps ───────────────────────────────────────────────────────── */}
      {steps.length === 0 ? (
        <p style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', padding: '16px 0' }}>
          No transfer steps available.
        </p>
      ) : (
        steps.map((step, index) => (
          <TimelineStep
            key={step.label ?? index}
            step={step}
            isLast={index === steps.length - 1}
          />
        ))
      )}
    </div>
  );
};

export default TransferTimeline;
