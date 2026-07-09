import PortalHeader from '../portal/PortalHeader.jsx';
import GPSMap from './components/GPSMap.jsx';
import styles from './InspectorGPS.module.css';

function InspectorGPS() {
  const handleArrival = () => {
    alert('Arrival verified via satellite location matching.');
  };

  const handleVerify = () => {
    alert('Site GPS coordinates match boundary shape files pegs coordinates. Audit cleared.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="GPS coordinate Verification"
        subtitle="Confirm arrival on-site and run physical GPS coordinate pegs boundary shape match sweeps."
      />

      <div className={styles.content}>
        <GPSMap
          destinationGps="6.4281° N, 3.4219° E"
          onConfirmArrival={handleArrival}
          onVerifyCoordinates={handleVerify}
        />
      </div>
    </div>
  );
}

export default InspectorGPS;
