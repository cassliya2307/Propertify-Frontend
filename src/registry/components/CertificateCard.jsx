// CertificateCard.jsx — PROPERTYIFY Land Registry Portal
import React from 'react';
import styles from './CertificateCard.module.css';

/* ─── SVG Icons (inline, no external deps) ───────────────────────────────── */
const IconCertificate = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
  </svg>
);

const IconEye = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconDownload = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const IconShare = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */

/**
 * Maps cert.status to the correct CSS module class name.
 */
const STATUS_CLASS_MAP = {
  active:  styles.active,
  expired: styles.expired,
  revoked: styles.revoked,
};

/**
 * Returns a human-readable status label.
 */
const STATUS_LABEL_MAP = {
  active:  'Active',
  expired: 'Expired',
  revoked: 'Revoked',
};

/**
 * Formats an ISO date string to a readable format e.g. "14 Jan 2024".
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
 * CertificateCard
 *
 * Displays a land title / ownership certificate with type label, status badge,
 * property details, and action buttons (Preview, Download PDF, Share).
 *
 * @param {{ cert: {
 *   id: string,
 *   type: string,
 *   propertyName: string,
 *   ownerName: string,
 *   issuedDate: string,
 *   status: 'active'|'expired'|'revoked',
 *   reference: string
 * }}} props
 */
const CertificateCard = ({ cert }) => {
  if (!cert) return null;

  const {
    type,
    propertyName,
    ownerName,
    issuedDate,
    status = 'active',
    reference,
  } = cert;

  const statusClass = STATUS_CLASS_MAP[status] ?? styles.active;
  const statusLabel = STATUS_LABEL_MAP[status] ?? status;

  /* Action handlers — UI only, extend as needed */
  const handlePreview   = () => console.log('Preview certificate:', reference);
  const handleDownload  = () => console.log('Download PDF:', reference);
  const handleShare     = () => console.log('Share certificate:', reference);

  return (
    <article className={styles.card} aria-label={`Certificate: ${propertyName}`}>
      {/* ── Header: type badge + status badge ──────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.certIconRow}>
            <div className={styles.certIcon} aria-hidden="true">
              <IconCertificate />
            </div>
            <span className={styles.typeBadge}>{type}</span>
          </div>
        </div>

        <span className={`${styles.statusBadge} ${statusClass}`} role="status">
          {statusLabel}
        </span>
      </div>

      {/* ── Body: property details ──────────────────────────────────────── */}
      <div className={styles.body}>
        <p className={styles.propName}>{propertyName}</p>
        <p className={styles.ownerLine}>
          Registered Owner: <span>{ownerName}</span>
        </p>
        <p className={styles.refLine}>Ref: {reference}</p>
      </div>

      {/* ── Footer: issued date + action buttons ───────────────────────── */}
      <div className={styles.footer}>
        <p className={styles.issuedDate}>
          Issued: <strong>{formatDate(issuedDate)}</strong>
        </p>

        <div className={styles.actionRow}>
          <button
            className={`${styles.actionBtn} ${styles.btnPreview}`}
            onClick={handlePreview}
            type="button"
            aria-label={`Preview certificate for ${propertyName}`}
          >
            <IconEye />
            Preview
          </button>

          <button
            className={`${styles.actionBtn} ${styles.btnDownload}`}
            onClick={handleDownload}
            type="button"
            aria-label={`Download PDF for ${propertyName}`}
          >
            <IconDownload />
            Download PDF
          </button>

          <button
            className={`${styles.actionBtn} ${styles.btnShare}`}
            onClick={handleShare}
            type="button"
            aria-label={`Share certificate for ${propertyName}`}
          >
            <IconShare />
            Share
          </button>
        </div>
      </div>
    </article>
  );
};

export default CertificateCard;
