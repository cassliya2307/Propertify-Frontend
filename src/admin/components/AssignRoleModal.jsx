import { useState } from 'react';
import styles from './AssignRoleModal.module.css';

const ROLES = [
  { value: 'admin', label: 'Platform Admin' },
  { value: 'officer', label: 'Verification Officer' },
  { value: 'customer', label: 'Customer' }
];

function AssignRoleModal({ user, onClose, onSave }) {
  const [role, setRole] = useState(user?.role || 'customer');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    // Simulate minor network delay
    await new Promise(r => setTimeout(r, 450));
    onSave(user.id, role);
    setIsSaving(false);
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Assign Role">
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.title}>Assign User Role</h2>
              <p className={styles.subtitle}>Select the permission tier for {user.name}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            <div className={styles.userInfo}>
              <div className={styles.avatar}>{user.name.charAt(0).toUpperCase()}</div>
              <div>
                <div className={styles.userName}>{user.name}</div>
                <div className={styles.userEmail}>{user.email}</div>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="role-select">Select New Role</label>
              <select
                id="role-select"
                value={role}
                onChange={e => setRole(e.target.value)}
                className={styles.select}
              >
                {ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Update Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignRoleModal;
