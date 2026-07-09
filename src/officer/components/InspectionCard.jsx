import styles from './InspectionCard.module.css';

export default function InspectionCard({ inspection, onClick }) {
  const {
    id,
    propertyName = 'Lekki Gardens Plot 14',
    address = '14 Admiralty Way, Lekki',
    gps = '6.4281° N, 3.4219° E',
    status = 'pending'
  } = inspection;

  return (
    <div className={styles.card} onClick={() => onClick && onClick(id)}>
      <div className={styles.visual}>
        <span className={styles.marker}>📍</span>
        <span className={styles.gps}>{gps}</span>
      </div>
      <div className={styles.body}>
        <div className={styles.header}>
          <h4 className={styles.title}>{propertyName}</h4>
          <span className={`${styles.badge} ${styles[`badge_${status}`]}`}>{status}</span>
        </div>
        <p className={styles.address}>{address}</p>
        <span className={styles.actionLink}>Open Inspection Workspace &rarr;</span>
      </div>
    </div>
  );
}
