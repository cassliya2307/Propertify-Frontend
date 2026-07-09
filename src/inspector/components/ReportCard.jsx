import styles from './ReportCard.module.css';

export default function ReportCard({ report, onDownload }) {
  const {
    id,
    propertyName = 'Lekki Gardens Plot 14',
    type = 'Inspection Report',
    dateGenerated = '2026-07-06',
    status = 'draft'
  } = report;

  return (
    <div className={styles.card}>
      <div className={styles.meta}>
        <span className={styles.idLabel}>ID: #{id}</span>
        <h4 className={styles.title}>{propertyName}</h4>
        <span className={styles.typeBadge}>{type}</span>
        <span className={styles.date}>Date: {new Date(dateGenerated).toLocaleDateString()}</span>
      </div>

      <div className={styles.actions}>
        <span className={`${styles.status} ${styles[status]}`}>{status}</span>
        <button className={styles.btn} onClick={() => onDownload && onDownload(id)}>
          Download PDF
        </button>
      </div>
    </div>
  );
}
