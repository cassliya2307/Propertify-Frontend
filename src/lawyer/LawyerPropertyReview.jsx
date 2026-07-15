import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { propertiesService } from '../services/index.js';
import PortalHeader from '../portal/PortalHeader.jsx';
import { PortalLoadingSkeleton, PortalEmptyState } from '../portal/index.js';
import styles from './LawyerPropertyReview.module.css';

function LawyerPropertyReview() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [legalNotes, setLegalNotes] = useState('');

  useEffect(() => {
    async function loadData() {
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
    loadData();
  }, [id]);

  const handleAction = (type) => {
    alert(`Legal action "${type}" submitted with note: "${legalNotes || 'None'}"`);
    window.location.href = '/lawyer/cases';
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Legal Property Review"
        subtitle="Formulate legal opinions, review survey coordinates, and log encumbrance determinations."
      />

      {isLoading ? (
        <PortalLoadingSkeleton rows={4} />
      ) : !property ? (
        <PortalEmptyState
          title="Filing not found"
          description="The requested case property ID is missing or invalid."
        />
      ) : (
        <div className={styles.grid}>
          {/* Main Attributes */}
          <div className={styles.leftCol}>
            <div className={styles.card}>
              <h3 className={styles.propTitle}>{property.title}</h3>
              <p className={styles.address}>📍 {(property.streetAddress || property.address) || `${property.city}, ${property.state}`}</p>
              
              <div className={styles.specs}>
                <div className={styles.spec}>
                  <label>Trust Score</label>
                  <strong className={styles.score}>88/100</strong>
                </div>
                <div className={styles.spec}>
                  <label>Inspection Status</label>
                  <strong className={styles.successText}>GPS Pegs Verified</strong>
                </div>
                <div className={styles.spec}>
                  <label>Valuation Amount</label>
                  <strong>₦{Number((property.estimatedValue ?? property.price ?? 0)).toLocaleString()}</strong>
                </div>
              </div>
            </div>

            {/* Legal notes workspace */}
            <div className={styles.card}>
              <h4 className={styles.sectionTitle}>Legal Opinions Notes</h4>
              <textarea
                rows="5"
                placeholder="Log land registry notes, court search result determinations, or survey discrepancies..."
                value={legalNotes}
                onChange={e => setLegalNotes(e.target.value)}
                className={styles.textarea}
              />
              
              <div className={styles.actionRow}>
                <button className={styles.rejectBtn} onClick={() => handleAction('Reject')}>
                  Reject Review
                </button>
                <button className={styles.infoBtn} onClick={() => handleAction('Request Info')}>
                  Request Info
                </button>
                <button className={styles.approveBtn} onClick={() => handleAction('Approve')}>
                  Approve Title
                </button>
              </div>
            </div>
          </div>

          {/* Client & Parties Side panel */}
          <div className={styles.rightCol}>
            <div className={styles.card}>
              <h4 className={styles.sectionTitle}>Transactional Context</h4>
              <div className={styles.contextItem}>
                <label>Deed Owner (Seller)</label>
                <strong>{property.ownerName || 'Registry Owner'}</strong>
                <span>Firm: Aluko & Oyebode Chambers</span>
              </div>
              
              <hr className={styles.divider} />

              <div className={styles.contextItem}>
                <label>Prospective Buyer</label>
                <strong>Buyer Escrow Client</strong>
                <span>Escrow Status: Funded (NGN {Number((property.estimatedValue ?? property.price ?? 0)).toLocaleString()})</span>
              </div>
            </div>

            <div className={styles.card}>
              <h4 className={styles.sectionTitle}>Property Registry Summary</h4>
              <div className={styles.detailRow}>
                <span>Land Size:</span>
                <strong>{property.size || 450} Sqm</strong>
              </div>
              <div className={styles.detailRow}>
                <span>Property Type:</span>
                <strong>{property.type || 'Detached Duplex'}</strong>
              </div>
              <div className={styles.detailRow}>
                <span>Litigation Risks:</span>
                <strong className={styles.lowRisk}>None Detected</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LawyerPropertyReview;
