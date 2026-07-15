import { useState } from 'react';
import { ROLES, ROLE_LABELS } from '../../constants/index.js';
import styles from './AssignRoleModal.module.css';

const ASSIGNABLE_ROLES = [
  ROLES.ADMIN,
  ROLES.OFFICER,
  ROLES.INSPECTOR,
  ROLES.LAWYER,
  ROLES.REGISTRY
];

function AssignRoleModal({ user, onClose, onSave, onRemove }) {
  const [actionType, setActionType] = useState('assign');
  const [role, setRole] = useState(ASSIGNABLE_ROLES[0]);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    if (actionType === 'assign') {
      await onSave(user.id, role);
    } else {
      await onRemove(user.id, role);
    }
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
              <h2 className={styles.title}>Manage User Roles</h2>
              <p className={styles.subtitle}>Assign or remove a role for {user.name}</p>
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
              <label htmlFor="action-select">Action</label>
              <select
                id="action-select"
                value={actionType}
                onChange={e => setActionType(e.target.value)}
                className={styles.select}
              >
                <option value="assign">Assign Role</option>
                <option value="remove">Remove Role</option>
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="role-select">Select Role</label>
              <select
                id="role-select"
                value={role}
                onChange={e => setRole(e.target.value)}
                className={styles.select}
              >
                {ASSIGNABLE_ROLES.map(r => (
                  <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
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
              {isSaving ? 'Processing...' : actionType === 'assign' ? 'Assign Role' : 'Remove Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignRoleModal;
