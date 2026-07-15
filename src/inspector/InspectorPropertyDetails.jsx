import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { propertiesService, documentsService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import styles from './InspectorPropertyDetails.module.css';

function InspectorPropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const propRes = await propertiesService.getById(id || 'PROP-001');
        if (propRes.success) setProperty(propRes.data);

        const docRes = await documentsService.list({ limit: 100 });
        if (docRes.success) setDocuments(docRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleStartChecklist = () => {
    window.location.href = `/inspector/checklist/${property?.id || 'PROP-001'}`;
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Survey File Details"
        subtitle="Review physical attributes, coordinate maps, owner credentials, and verification logs."
        actions={
          property && (
            <button className={styles.actionBtn} onClick={handleStartChecklist}>
              Start Checklist
            </button>
          )
        }
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : !property ? (
        <PortalEmptyState
          title="Filing not found"
          description="The requested inspection details ID does not match any registered asset."
        />
      ) : (
        <div className={styles.grid}>
          {/* Main Attributes Panel */}
          <div className={styles.leftCol}>
            <div className={styles.card}>
              <div className={styles.imagePlaceholder}>
                <span>🖼️ Property Visual Reference Captures</span>
              </div>

              <div className={styles.attributes}>
                <span className={styles.monoLabel}>Property ID: #{property.id}</span>
                <h3 className={styles.propTitle}>{property.title}</h3>
                <p className={styles.address}>📍 {(property.streetAddress || property.address) || `${property.city}, ${property.state}`}</p>
                <span className={styles.price}>₦{Number((property.estimatedValue ?? property.price ?? 0)).toLocaleString()}</span>

                <div className={styles.specsGrid}>
                  <div className={styles.spec}>
                    <label>Property Type</label>
                    <strong>{property.type || 'Detached Duplex'}</strong>
                  </div>
                  <div className={styles.spec}>
                    <label>Land Size</label>
                    <strong>{property.size || 450} Sqm</strong>
                  </div>
                  <div className={styles.spec}>
                    <label>Coordinates GPS</label>
                    <strong className={styles.mono}>6.4281° N, 3.4219° E</strong>
                  </div>
                  <div className={styles.spec}>
                    <label>Construction Year</label>
                    <strong>{property.yearBuilt || 2021}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification History Logs */}
            <div className={styles.card}>
              <h4 className={styles.sectionTitle}>Verification & Audit Logs</h4>
              <div className={styles.timeline}>
                <div className={styles.timelineItem}>
                  <span className={styles.timelineTime}>Today</span>
                  <strong>Inspection Scheduled</strong>
                  <p>Inspector dispatched to coordinates pegs site.</p>
                </div>
                <div className={styles.timelineItem}>
                  <span className={styles.timelineTime}>2 days ago</span>
                  <strong>Documents Uploaded</strong>
                  <p>Title deed and survey plan verified by registry lawyers.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Info Panels */}
          <div className={styles.rightCol}>
            {/* Owners & Buyers Info */}
            <div className={styles.card}>
              <h4 className={styles.sectionTitle}>Client Context</h4>
              <div className={styles.contextBlock}>
                <div className={styles.contextItem}>
                  <label>Property Seller</label>
                  <strong>{property.ownerName || 'Verified Owner'}</strong>
                  <span>Phone: +234 803 111 2222</span>
                </div>
                <div className={styles.contextItem} style={{ marginTop: '12px' }}>
                  <label>Prospective Buyer</label>
                  <strong>Verified Buyer Client</strong>
                  <span>Phone: +234 809 333 4444</span>
                </div>
              </div>
            </div>

            {/* Attached Registry Documents */}
            <div className={styles.card}>
              <h4 className={styles.sectionTitle}>Attached Certificates</h4>
              {documents.length === 0 ? (
                <p className={styles.emptyText}>No documents attached.</p>
              ) : (
                <div className={styles.docsList}>
                  {documents.map(d => (
                    <div key={d.id} className={styles.docItem}>
                      <span className={styles.docIcon}>📄</span>
                      <div className={styles.docMeta}>
                        <strong>{d.title || d.name}</strong>
                        <span>ID: #{d.id} • {d.type || 'Title Deed'}</span>
                      </div>
                      <a href="#download" className={styles.downloadLink} onClick={(e) => { e.preventDefault(); alert('Downloading certificate...'); }}>
                        Get
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InspectorPropertyDetails;
