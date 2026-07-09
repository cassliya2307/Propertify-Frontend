import { useState, useEffect } from 'react';
import { usersService } from '../../services/index.js';
import styles from './AssignVerificationModal.module.css';

function AssignVerificationModal({ property, onClose, onSave }) {
  const [officers, setOfficers] = useState([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOfficers() {
      try {
        const res = await usersService.getUsers({ role: 'officer', limit: 100 });
        if (res.success) {
          const list = res.data || [];
          setOfficers(list);
          if (list.length > 0) {
            setSelectedOfficerId(list[0].id);
          }
        }
      } catch (err) {
        setError('Failed to load verification officers.');
      } finally {
        setIsLoading(false);
      }
    }
    loadOfficers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOfficerId) {
      setError('Please select a verification officer.');
      return;
    }
    setIsSaving(true);
    setError('');
    const officer = officers.find(o => o.id === selectedOfficerId);
    try {
      await onSave(property.id, {
        officerId: officer.id,
        officerName: officer.name,
        notes: notes || `Property assigned to ${officer.name} for verification.`
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to assign verification.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Assign Verification">
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <polyline points="16 11 18 13 22 9"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Assign Verification</h2>
              <p className={styles.subtitle}>Select an officer to inspect this property record.</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.body}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.propertyCard}>
            <div className={styles.propAvatar}>
              {property?.title?.[0]?.toUpperCase() || 'P'}
            </div>
            <div className={styles.propInfo}>
              <span className={styles.propName}>{property?.title}</span>
              <span className={styles.propAddress}>{property?.address}</span>
            </div>
          </div>

          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading officers...</p>
            </div>
          ) : (
            <div className={styles.formFields}>
              <div className={styles.field}>
                <label htmlFor="officerSelect">Verification Officer</label>
                <select
                  id="officerSelect"
                  className={styles.select}
                  value={selectedOfficerId}
                  onChange={e => setSelectedOfficerId(e.target.value)}
                  required
                >
                  {officers.length === 0 ? (
                    <option value="">No officers available</option>
                  ) : (
                    officers.map(off => (
                      <option key={off.id} value={off.id}>{off.name} ({off.location || 'Lagos'})</option>
                    ))
                  )}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="assignNotes">Instruction Notes</label>
                <textarea
                  id="assignNotes"
                  className={styles.textarea}
                  placeholder="Enter specific instructions or notes for the inspector..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows="4"
                />
              </div>
            </div>
          )}

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={isSaving || isLoading || officers.length === 0}>
              {isSaving ? 'Assigning...' : 'Assign Officer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignVerificationModal;
