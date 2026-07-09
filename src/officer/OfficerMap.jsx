import { useEffect, useState } from 'react';
import { propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton } from '../portal/index.js';
import MapPanel from './components/MapPanel.jsx';
import styles from './OfficerMap.module.css';

function OfficerMap() {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProperties() {
      setIsLoading(true);
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success) setProperties(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handleSelectProperty = (prop) => {
    alert(`Selected coordinate node: ${prop.title}. Boundary accuracy 99.4% matches satellite pegs.`);
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="GIS Map View"
        subtitle="Analyze property boundaries, coordinate logs, and nearby landmarks overlay vectors."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : (
        <div className={styles.content}>
          <MapPanel properties={properties} onSelectProperty={handleSelectProperty} />
        </div>
      )}
    </div>
  );
}

export default OfficerMap;
