import styles from './ReportCard.module.css';

export default function ReportCard({ report, onDownload }) {
  const { id, propertyName, dateGenerated, status = 'completed', auditSummary } = report;

  return (
    <div className={styles.card}>
      <div className={styles.meta}>
        <span className={styles.idLabel}>Report Ref: #{id}</span>
        <h4 className={styles.title}>{propertyName}</h4>
        <p className={styles.summary}>{auditSummary || 'GPS coordinates checklist and legal clearance verification document.'}</p>
        <span className={styles.date}>Generated on: {new Date(dateGenerated).toLocaleDateString()}</span>
      </div>

      <div className={styles.actions}>
        <span className={styles.statusLabel}>Approved</span>
        <button className={styles.btn} onClick={() => onDownload && onDownload(id)}>
          Download PDF
        </button>
      </div>
    </div>
  );
}
