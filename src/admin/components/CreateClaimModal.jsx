import { useState, useEffect } from 'react';
import { insuranceService } from '../../services/index.js';
import styles from './CreateClaimModal.module.css';

function CreateClaimModal({ onClose, onSave }) {
  const [policies, setPolicies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [policyId, setPolicyId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadPolicies() {
      try {
        const res = await insuranceService.list({ status: 'active', limit: 100 });
        if (res.success && res.data?.length > 0) {
          setPolicies(res.data);
          setPolicyId(res.data[0].id);
          // Suggest 10% of coverage as default claim limit
          setAmount(Math.floor(res.data[0].coverageAmount * 0.05).toString());
        }
      } catch (err) {
        setError('Failed to fetch active policies.');
      } finally {
        setIsLoading(false);
      }
    }
    loadPolicies();
  }, []);

  const handlePolicyChange = (e) => {
    const nextPolId = e.target.value;
    setPolicyId(nextPolId);
    const pol = policies.find(p => p.id === nextPolId);
    if (pol) {
      setAmount(Math.floor(pol.coverageAmount * 0.05).toString());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!policyId) {
      setError('Please select an active insurance policy.');
      return;
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please input a valid positive amount.');
      return;
    }
    if (!reason.trim()) {
      setError('Please describe the reported claim incident.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    const pol = policies.find(p => p.id === policyId);
    try {
      await onSave({
        policyId,
        propertyId: pol?.propertyId,
        propertyName: pol?.propertyName,
        amount: numAmount,
        reason,
        userName: pol?.ownerName,
        userId: pol?.userId || 'USR-CLAIMANT',
        status: 'under-review'
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit claim.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Submit Claim Form">
        
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Submit Indemnity Claim</h2>
              <p className={styles.subtitle}>Report property damages or title loss events.</p>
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
              <p>Loading active policy covers...</p>
            </div>
          ) : policies.length === 0 ? (
            <p className={styles.noPolicyText}>No active insurance policies are registered in the system to file claims against.</p>
          ) : (
            <div className={styles.fields}>
              {/* Policy Select */}
              <div className={styles.field}>
                <label>Active Policy Cover</label>
                <select
                  className={styles.select}
                  value={policyId}
                  onChange={handlePolicyChange}
                  required
                >
                  {policies.map(p => (
                    <option key={p.id} value={p.id}>{p.propertyName} ({p.id})</option>
                  ))}
                </select>
              </div>

              {/* Amount input */}
              <div className={styles.field}>
                <label>Estimated Damages Amount (NGN)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="e.g. 7500000"
                  required
                  min="1"
                />
              </div>

              {/* Reason text */}
              <div className={styles.field}>
                <label>Incident Description & Cause</label>
                <textarea
                  className={styles.textarea}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="Describe flood damages, title peg disputes, registry overlaps..."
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
            <button type="submit" className={styles.submitBtn} disabled={isLoading || policies.length === 0 || isSubmitting}>
              {isSubmitting ? 'Submitting Report...' : 'File Claim'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default CreateClaimModal;
