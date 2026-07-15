import { useState, useEffect } from 'react';
import { propertiesService } from '../../services/index.js';
import styles from './CreatePolicyModal.module.css';

const PROVIDERS = ['Leadway Assurance PLC', 'AXA Mansard Insurance', 'AIICO Insurance PLC', 'Custodian & Allied Insurance'];

function CreatePolicyModal({ onClose, onSave }) {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [propertyId, setPropertyId] = useState('');
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [coverageLimit, setCoverageLimit] = useState('');
  const [annualPremium, setAnnualPremium] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadProperties() {
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success && res.data?.length > 0) {
          setProperties(res.data);
          setPropertyId(res.data[0].id);
          // Defaults: coverage = property price, premium = 0.1% of price
          setCoverageLimit(res.data[0].price.toString());
          setAnnualPremium(Math.floor(res.data[0].price * 0.001).toString());
        }
      } catch (err) {
        setError('Failed to fetch properties.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

  const handlePropertyChange = (e) => {
    const nextPropId = e.target.value;
    setPropertyId(nextPropId);
    const p = properties.find(item => item.id === nextPropId);
    if (p) {
      setCoverageLimit((p.estimatedValue ?? p.price ?? 0).toString());
      setAnnualPremium(Math.floor((p.estimatedValue ?? p.price ?? 0) * 0.001).toString());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!propertyId) {
      setError('Please select a target property asset.');
      return;
    }
    const numLimit = Number(coverageLimit);
    const numPremium = Number(annualPremium);
    if (isNaN(numLimit) || numLimit <= 0 || isNaN(numPremium) || numPremium <= 0) {
      setError('Please input valid positive amounts.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    const prop = properties.find(p => p.id === propertyId);
    try {
      await onSave({
        propertyId,
        coverageAmount: numLimit,
        premiumAmount: numPremium,
        provider,
        userName: prop?.ownerName || 'Property Owner',
        userId: prop?.ownerId || 'USR-OWNER-001',
        status: 'active'
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to issue policy binder.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Issue Policy Binder">
        
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Issue Insurance Policy</h2>
              <p className={styles.subtitle}>Bind indemnity protection to registered property assets.</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className={styles.body}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading properties list...</p>
            </div>
          ) : (
            <div className={styles.fields}>
              {/* Property Select */}
              <div className={styles.field}>
                <label>Target Asset</label>
                <select
                  className={styles.select}
                  value={propertyId}
                  onChange={handlePropertyChange}
                  required
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.title} ({p.id})</option>
                  ))}
                </select>
              </div>

              {/* Provider Select */}
              <div className={styles.field}>
                <label>Underwriting Provider</label>
                <select
                  className={styles.select}
                  value={provider}
                  onChange={e => setProvider(e.target.value)}
                  required
                >
                  {PROVIDERS.map(pr => (
                    <option key={pr} value={pr}>{pr}</option>
                  ))}
                </select>
              </div>

              {/* Coverage Limit */}
              <div className={styles.field}>
                <label>Coverage Limit (NGN)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={coverageLimit}
                  onChange={e => setCoverageLimit(e.target.value)}
                  required
                  min="1"
                />
              </div>

              {/* Annual Premium */}
              <div className={styles.field}>
                <label>Annual Premium (NGN)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={annualPremium}
                  onChange={e => setAnnualPremium(e.target.value)}
                  required
                  min="1"
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isLoading || isSubmitting}>
              {isSubmitting ? 'Issuing Policy...' : 'Issue Policy'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default CreatePolicyModal;
