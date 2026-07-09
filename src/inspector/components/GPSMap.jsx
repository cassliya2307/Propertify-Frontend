import { useState } from 'react';
import styles from './GPSMap.module.css';

export default function GPSMap({ destinationGps = '6.4281° N, 3.4219° E', onConfirmArrival, onVerifyCoordinates }) {
  const [arrived, setArrived] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleArrival = () => {
    setArrived(true);
    onConfirmArrival && onConfirmArrival();
  };

  const handleVerify = () => {
    setVerified(true);
    onVerifyCoordinates && onVerifyCoordinates();
  };

  return (
    <div className={styles.container}>
      <div className={styles.mapCanvas}>
        <div className={styles.mapGridLines} />
        
        {/* Destination Coordinate PIN */}
        <div className={styles.destPin} style={{ top: '40%', left: '50%' }}>
          📍 <span className={styles.pinLabel}>Target: {destinationGps}</span>
        </div>

        {/* Current Location Marker */}
        <div className={styles.currPin} style={{ top: '65%', left: '35%' }}>
          🔵 <span className={styles.pinLabel}>My Location</span>
        </div>

        <div className={styles.infoOverlay}>
          <span className={styles.accuracy}>GPS Accuracy: &plusmn;3 meters</span>
          <span className={styles.distance}>Distance: 240m</span>
        </div>
      </div>

      <div className={styles.actionRow}>
        <button
          className={`${styles.actionBtn} ${arrived ? styles.btnSuccess : ''}`}
          onClick={handleArrival}
          disabled={arrived}
        >
          {arrived ? '✓ Arrived at Site' : 'Confirm Arrival'}
        </button>
        
        <button
          className={`${styles.actionBtn} ${verified ? styles.btnSuccess : ''}`}
          onClick={handleVerify}
          disabled={!arrived || verified}
        >
          {verified ? '✓ Coordinates Verified' : 'Verify Coordinates'}
        </button>
      </div>
    </div>
  );
}
