import { useState, useEffect } from 'react';
import { propertiesService } from '../../services/index.js';
import styles from './InitiateEscrowModal.module.css';

const DEFAULT_CONDITIONS = 'Deed validation approval, Site survey matches maps, Legal title search completed';

function InitiateEscrowModal({ onClose, onSave }) {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [propertyId, setPropertyId] = useState('');
  const [amount, setAmount] = useState('');
  const [conditions, setConditions] = useState(DEFAULT_CONDITIONS);
  const [releaseDate, setReleaseDate] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadProperties() {
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success && res.data?.length > 0) {
          setProperties(res.data);
          setPropertyId(res.data[0].id);
          // Suggest 10% of property price as default escrow hold amount
          setAmount(Math.floor(res.data[0].price * 0.1).toString());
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
      setAmount(Math.floor((p.estimatedValue ?? p.price ?? 0) * 0.1).toString());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!propertyId) {
      setError('Please select a target property asset.');
      return;
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please input a valid positive amount.');
      return;
    }
    if (!releaseDate) {
      setError('Please select a target release date.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    const prop = properties.find(p => p.id === propertyId);
    try {
      // Record escrow deposit inside payments ledger
      await onSave({
        propertyId,
        amount: numAmount,
        type: 'escrow-deposit',
        paymentMethod: 'Escrow Account Balance',
        userName: prop?.ownerName || 'Property Buyer',
        userId: prop?.ownerId || 'USR-BUYER-001',
        currency: 'NGN',
        status: 'completed',
        conditions,
        releaseDate
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to initiate escrow vault.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Initiate Escrow Vault">
        
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Initiate Escrow Vault</h2>
              <p className={styles.subtitle}>Hold client deposits secure during audits.</p>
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

              {/* Amount input */}
              <div className={styles.field}>
                <label>Amount Held (NGN)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="e.g. 1500000"
                  required
                  min="1"
                />
              </div>

              {/* Release date input */}
              <div className={styles.field}>
                <label>Release Target Date</label>
                <input
                  type="date"
                  className={styles.input}
                  value={releaseDate}
                  onChange={e => setReleaseDate(e.target.value)}
                  required
                />
              </div>

              {/* Conditions text */}
              <div className={styles.field}>
                <label>Escrow Release Conditions</label>
                <textarea
                  className={styles.textarea}
                  value={conditions}
                  onChange={e => setConditions(e.target.value)}
                  placeholder="Separate conditions with commas..."
                  rows="3"
                  required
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
              {isSubmitting ? 'Initiating Vault...' : 'Deposit to Escrow'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default InitiateEscrowModal;
