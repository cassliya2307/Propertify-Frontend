import { useState } from 'react';
import styles from './MapPanel.module.css';

export default function MapPanel({ properties = [], onSelectProperty }) {
  const [layer, setLayer] = useState('Satellite');
  const [zoom, setZoom] = useState(14);
  const [search, setSearch] = useState('');

  const filtered = properties.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.container}>
      {/* Side selection panel */}
      <div className={styles.sidePanel}>
        <div className={styles.searchBox}>
          <input
            type="search"
            placeholder="Search GPS coordinates..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.list}>
          <span className={styles.sectionLabel}>Active Coordinates Files</span>
          {filtered.map(p => (
            <div
              key={p.id}
              className={styles.item}
              onClick={() => onSelectProperty && onSelectProperty(p)}
            >
              <strong>{p.title}</strong>
              <span className={styles.city}>{p.city} • {p.state || 'Lagos'}</span>
              <span className={styles.gps}>GPS: 6.4281° N, 3.4219° E</span>
            </div>
          ))}
        </div>
      </div>

      {/* Map Sandbox */}
      <div className={styles.mapSandbox} style={{ filter: layer === 'Street' ? 'grayscale(0.2)' : 'none' }}>
        {/* Layer display */}
        <div className={styles.mapCanvas}>
          <div className={styles.boundaryOverlay}>
            <div className={styles.polygonOutline} />
            <span className={styles.boundaryLabel}>Verify Bound Match: 99.4%</span>
          </div>

          <div className={styles.landmarkPin} style={{ top: '35%', left: '45%' }}>
            📍 <span className={styles.pinLabel}>Landmark: Lekki Mall</span>
          </div>

          <div className={styles.landmarkPin} style={{ top: '60%', left: '25%' }}>
            🏠 <span className={styles.pinLabel}>PROP-001 (Duplex)</span>
          </div>
        </div>

        {/* Map controls */}
        <div className={styles.controls}>
          <div className={styles.controlGroup}>
            <button className={styles.ctrlBtn} onClick={() => setZoom(prev => Math.min(prev + 1, 18))}>+</button>
            <button className={styles.ctrlBtn} onClick={() => setZoom(prev => Math.max(prev - 1, 10))}>-</button>
          </div>

          <div className={styles.controlGroup}>
            <button
              className={`${styles.ctrlBtn} ${layer === 'Satellite' ? styles.ctrlActive : ''}`}
              onClick={() => setLayer('Satellite')}
            >
              Satellite
            </button>
            <button
              className={`${styles.ctrlBtn} ${layer === 'Street' ? styles.ctrlActive : ''}`}
              onClick={() => setLayer('Street')}
            >
              Street
            </button>
          </div>

          <span className={styles.zoomIndicator}>Zoom: {zoom}x</span>
        </div>
      </div>
    </div>
  );
}
