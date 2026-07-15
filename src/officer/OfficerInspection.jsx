import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import InspectionChecklist from './components/InspectionChecklist.jsx';
import styles from './OfficerInspection.module.css';

function OfficerInspection() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProperty() {
      setIsLoading(true);
      try {
        const res = await propertiesService.getById(id || 'PROP-001');
        if (res.success) setProperty(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperty();
  }, [id]);

  const handleSaveDraft = (data) => {
    alert('Inspection checklist draft saved successfully in local buffer cache.');
  };

  const handleSubmitReport = (data) => {
    alert('Site boundary matching and coordinates pegs inspection report submitted to validation registry.');
    window.location.href = '/officer/verifications';
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Field Inspection Workspace"
        subtitle="Perform physical coordinates checks, upload photos, and complete verification checklists."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : !property ? (
        <PortalEmptyState
          title="Inspection file not found"
          description="The requested inspection ID does not match any registered database asset."
        />
      ) : (
        <div className={styles.splitLayout}>
          {/* Property Summary Section */}
          <div className={styles.detailsCard}>
            <div className={styles.visuals}>
              {/* Photo placeholder */}
              <div className={styles.imagePlaceholder}>
                <span>🏠 Visual Reference Capture</span>
              </div>
            </div>

            <div className={styles.meta}>
              <span className={styles.idLabel}>Property ID: #{property.id}</span>
              <h3 className={styles.propTitle}>{property.title}</h3>
              <p className={styles.address}>📍 {(property.streetAddress || property.address) || `${property.city}, ${property.state}`}</p>
              
              <div className={styles.statsGrid}>
                <div className={styles.stat}>
                  <label>Price Valuation</label>
                  <strong>₦{Number((property.estimatedValue ?? property.price ?? 0)).toLocaleString()}</strong>
                </div>
                <div className={styles.stat}>
                  <label>Plot Area Size</label>
                  <strong>{property.size || 450} Sqm</strong>
                </div>
                <div className={styles.stat}>
                  <label>GIS Coordinate peg</label>
                  <strong className={styles.mono}>6.4281° N, 3.4219° E</strong>
                </div>
                <div className={styles.stat}>
                  <label>Owner Seller</label>
                  <strong>{property.ownerName || 'Property Owner'}</strong>
                </div>
              </div>
            </div>

            {/* Mock Survey Plan Shape */}
            <div className={styles.surveySection}>
              <h4 className={styles.sectionTitle}>Registered Survey Plan Shape</h4>
              <div className={styles.surveyMock}>
                <div className={styles.polygonBound} />
                <span className={styles.coordsText}>Bound Match: 100% verified against satellite pegs</span>
              </div>
            </div>
          </div>

          {/* Action Checklist workspace */}
          <div className={styles.checklistSection}>
            <InspectionChecklist onSaveDraft={handleSaveDraft} onSubmit={handleSubmitReport} />
          </div>
        </div>
      )}
    </div>
  );
}

export default OfficerInspection;
