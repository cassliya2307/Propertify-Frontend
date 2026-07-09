import styles from './OwnershipRecordCard.module.css';

export default function OwnershipRecordCard({ record }) {
  if (!record) return null;

  const {
    id = 'PROP-001',
    propertyName = 'Lekki Gardens Plot 14',
    parcelNumber = 'PRCL-882-991',
    ownerName = 'Registry Owner',
    previousOwners = ['Chief Adeleke (2015)', 'Lagos Land Corp (2010)'],
    trustScore = 92,
    verificationStatus = 'verified',
    legalStatus = 'clean',
    inspectionStatus = 'passed'
  } = record;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span className={styles.monoLabel}>PARCEL NO: {parcelNumber}</span>
          <h3 className={styles.title}>{propertyName}</h3>
        </div>
        <span className={`${styles.statusBadge} ${styles[verificationStatus]}`}>{verificationStatus}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.detailRow}>
          <span className={styles.label}>Current Title Holder</span>
          <strong className={styles.val}>{ownerName}</strong>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.label}>Previous Owners (Historical Trace)</span>
          <div className={styles.historyList}>
            {previousOwners.map((owner, idx) => (
              <span key={idx} className={styles.ownerTag}>🕰️ {owner}</span>
            ))}
          </div>
        </div>

        <div className={styles.specsGrid}>
          <div className={styles.spec}>
            <label>Trust Score</label>
            <strong className={styles.score}>{trustScore}/100</strong>
          </div>
          <div className={styles.spec}>
            <label>Legal Status</label>
            <strong className={styles.legal}>{legalStatus.toUpperCase()}</strong>
          </div>
          <div className={styles.spec}>
            <label>Field Survey</label>
            <strong className={styles.survey}>{inspectionStatus.toUpperCase()}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
