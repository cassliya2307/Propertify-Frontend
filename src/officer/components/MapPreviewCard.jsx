import styles from './MapPreviewCard.module.css';

export default function MapPreviewCard({ visit, onReschedule }) {
  const {
    id,
    propertyName = 'Lekki Duplex',
    address = '12 Admiralty Way, Lekki',
    gps = '6.4281° N, 3.4219° E',
    time = '10:00 AM',
    status = 'upcoming'
  } = visit;

  return (
    <div className={styles.card}>
      <div className={styles.mapMock}>
        <div className={styles.mapGridLines}>
          <div className={styles.coordinatePin}>📍</div>
        </div>
        <span className={styles.gpsCoord}>{gps}</span>
      </div>

      <div className={styles.details}>
        <div className={styles.header}>
          <h4 className={styles.title}>{propertyName}</h4>
          <span className={`${styles.status} ${styles[status]}`}>{status}</span>
        </div>
        <p className={styles.address}>{address}</p>
        
        <div className={styles.footer}>
          <span className={styles.timeLabel}>🕗 Scheduled: {time}</span>
          <button className={styles.rescheduleBtn} onClick={() => onReschedule && onReschedule(id)}>
            Reschedule
          </button>
        </div>
      </div>
    </div>
  );
}
