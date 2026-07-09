import { useState, useEffect } from 'react';
import { propertiesService } from '../../services/index.js';
import styles from './CreatePaymentModal.module.css';

const PAYMENT_TYPES = [
  { value: 'verification-fee', label: 'Verification Fee' },
  { value: 'trust-score-fee', label: 'Trust Score Fee' },
  { value: 'property-purchase', label: 'Property Purchase' },
  { value: 'escrow-deposit', label: 'Escrow Deposit' },
  { value: 'insurance-premium', label: 'Insurance Premium' },
  { value: 'inspection-fee', label: 'Inspection Fee' },
  { value: 'legal-review-fee', label: 'Legal Review Fee' },
  { value: 'registry-fee', label: 'Registry Fee' }
];

const METHODS = ['Bank Transfer', 'Credit Card', 'Escrow Account Balance', 'USSD Settlement'];

function CreatePaymentModal({ onClose, onSave }) {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [propertyId, setPropertyId] = useState('');
  const [type, setType] = useState('verification-fee');
  const [amount, setAmount] = useState('150000');
  const [method, setMethod] = useState('Bank Transfer');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadProperties() {
      try {
        const res = await propertiesService.list({ limit: 100 });
        if (res.success && res.data?.length > 0) {
          setProperties(res.data);
          setPropertyId(res.data[0].id);
        }
      } catch (err) {
        setError('Failed to fetch target properties.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProperties();
  }, []);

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

    setIsSubmitting(true);
    setError('');
    const prop = properties.find(p => p.id === propertyId);
    try {
      await onSave({
        propertyId,
        amount: numAmount,
        type,
        paymentMethod: method,
        userName: prop?.ownerName || 'Property Buyer',
        userId: prop?.ownerId || 'USR-BUYER-001',
        currency: 'NGN',
        status: 'completed'
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to initialize payment gateway.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Create Payment Invoice">
        
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2"/>
                <line x1="2" y1="10" x2="22" y2="10"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Initialize Payment Ledger</h2>
              <p className={styles.subtitle}>Audit checkout payments or fee deposits.</p>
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
                  onChange={e => setPropertyId(e.target.value)}
                  required
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.title} ({p.id})</option>
                  ))}
                </select>
              </div>

              {/* Payment Type Select */}
              <div className={styles.field}>
                <label>Filing Fee Category</label>
                <select
                  className={styles.select}
                  value={type}
                  onChange={e => setType(e.target.value)}
                  required
                >
                  {PAYMENT_TYPES.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Amount input */}
              <div className={styles.field}>
                <label>Amount (NGN)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="e.g. 150000"
                  required
                  min="1"
                />
              </div>

              {/* Method select */}
              <div className={styles.field}>
                <label>Settlement Method</label>
                <select
                  className={styles.select}
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                  required
                >
                  {METHODS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isLoading || isSubmitting}>
              {isSubmitting ? 'Processing Checkout...' : 'Record Payment'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default CreatePaymentModal;
