import styles from './InspectionCard.module.css';

export default function InspectionCard({ inspection, onStart, onNavigate }) {
  const {
    id,
    propertyName = 'Lekki Gardens',
    address = 'Admiralty Way, Lekki',
    ownerName = 'Seller Owner',
    buyerName = 'Buyer Client',
    time = '10:00 AM',
    priority = 'High',
    distance = '2.4 km',
    trustScore = 80
  } = inspection;

  return (
    <div className={styles.card}>
      <div className={styles.imagePlaceholder}>
        <span className={styles.priority}>{priority}</span>
        <span className={styles.distance}>📍 {distance}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.header}>
          <h4 className={styles.title}>{propertyName}</h4>
          <span className={styles.score}>Trust: {trustScore}</span>
        </div>
        <p className={styles.address}>{address}</p>

        <div className={styles.parties}>
          <div>
            <span className={styles.label}>Owner</span>
            <span className={styles.val}>{ownerName}</span>
          </div>
          <div>
            <span className={styles.label}>Buyer</span>
            <span className={styles.val}>{buyerName}</span>
          </div>
        </div>

        <div className={styles.timeRow}>
          <span>🕗 Scheduled: <strong>{time}</strong></span>
        </div>

        <div className={styles.actions}>
          <button className={styles.navBtn} onClick={() => onNavigate && onNavigate(id)}>
            Get Directions
          </button>
          <button className={styles.startBtn} onClick={() => onStart && onStart(id)}>
            Start Inspection
          </button>
        </div>
      </div>
    </div>
  );
}
