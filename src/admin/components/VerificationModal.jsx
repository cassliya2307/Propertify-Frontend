import { useState, useEffect } from 'react';
import { propertiesService, usersService } from '../../services/index.js';
import styles from './VerificationModal.module.css';

function VerificationModal({ onClose, onSave }) {
  const [properties, setProperties] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    propertyId: '',
    officerId: '',
    priority: 'medium',
    notes: '',
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [propRes, offRes] = await Promise.all([
          propertiesService.list({ limit: 100 }),
          usersService.getUsers({ role: 'officer', limit: 100 }),
        ]);

        if (propRes.success) {
          const list = propRes.data || [];
          setProperties(list);
          if (list.length > 0) setForm(prev => ({ ...prev, propertyId: list[0].id }));
        }

        if (offRes.success) {
          const list = offRes.data || [];
          setOfficers(list);
          if (list.length > 0) setForm(prev => ({ ...prev, officerId: list[0].id }));
        }
      } catch (err) {
        setError('Failed to load properties and officers list.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.propertyId || !form.officerId) {
      setError('Please select both a property and an officer.');
      return;
    }
    setIsSaving(true);
    setError('');

    const prop = properties.find(p => p.id === form.propertyId);
    const off = officers.find(o => o.id === form.officerId);

    try {
      await onSave({
        propertyId: form.propertyId,
        propertyName: prop?.title || 'Unknown Property',
        ownerId: prop?.ownerId || 'unknown',
        ownerName: prop?.ownerName || 'Unknown Owner',
        officerId: form.officerId,
        officerName: off?.name || 'Unknown Officer',
        priority: form.priority,
        status: 'assigned',
        stage: 'assigned',
        notes: form.notes || 'Verification workflow case initialized.',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to initialize verification.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Create Verification Case">
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Create Verification Case</h2>
              <p className={styles.subtitle}>Initialize a new verification lifecycle case workflow.</p>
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

          {isLoading ? (
            <div className={styles.loaderContainer}>
              <div className={styles.spinner} />
              <p>Loading database properties...</p>
            </div>
          ) : (
            <div className={styles.formFields}>
              {/* Select Property */}
              <div className={styles.field}>
                <label htmlFor="propSelect">Target Property</label>
                <select
                  id="propSelect"
                  className={styles.select}
                  value={form.propertyId}
                  onChange={e => setForm(prev => ({ ...prev, propertyId: e.target.value }))}
                  required
                >
                  {properties.length === 0 ? (
                    <option value="">No properties available</option>
                  ) : (
                    properties.map(p => (
                      <option key={p.id} value={p.id}>{p.title} ({p.id})</option>
                    ))
                  )}
                </select>
              </div>

              {/* Select Officer */}
              <div className={styles.field}>
                <label htmlFor="offSelect">Assigned Inspection Officer</label>
                <select
                  id="offSelect"
                  className={styles.select}
                  value={form.officerId}
                  onChange={e => setForm(prev => ({ ...prev, officerId: e.target.value }))}
                  required
                >
                  {officers.length === 0 ? (
                    <option value="">No officers available</option>
                  ) : (
                    officers.map(o => (
                      <option key={o.id} value={o.id}>{o.name} ({o.location || 'Lagos'})</option>
                    ))
                  )}
                </select>
              </div>

              {/* Select Priority */}
              <div className={styles.field}>
                <label htmlFor="prioSelect">Priority level</label>
                <select
                  id="prioSelect"
                  className={styles.select}
                  value={form.priority}
                  onChange={e => setForm(prev => ({ ...prev, priority: e.target.value }))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              {/* Instruction Notes */}
              <div className={styles.field}>
                <label htmlFor="notesText">Case Guidelines Notes</label>
                <textarea
                  id="notesText"
                  className={styles.textarea}
                  placeholder="Enter specific instructions or guidelines for the assigned team..."
                  value={form.notes}
                  onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows="3"
                />
              </div>
            </div>
          )}

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={isSaving || isLoading || properties.length === 0}>
              {isSaving ? 'Initializing...' : 'Create Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default VerificationModal;
