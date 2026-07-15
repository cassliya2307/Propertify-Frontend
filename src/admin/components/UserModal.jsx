import { useState, useEffect } from 'react';
import styles from './UserModal.module.css';
import { ROLES as GLOBAL_ROLES } from '../../constants/index.js';

// Convert global roles object to an array for the dropdown, mapping them to their backend counterparts
const ROLES = [
  { value: GLOBAL_ROLES.ADMIN, label: 'Administrator' },
  { value: GLOBAL_ROLES.OFFICER, label: 'Verification Officer' },
  { value: GLOBAL_ROLES.LAWYER, label: 'Legal Officer' },
  { value: GLOBAL_ROLES.REGISTRY, label: 'Registry Officer' },
  { value: GLOBAL_ROLES.PROPERTY_OWNER, label: 'Customer / Property Owner' }
];

const STATUSES = ['active', 'inactive', 'suspended'];
const ACCOUNT_TYPES = ['Buyer', 'Seller', 'Lawyer', 'Surveyor', 'Insurance Officer', 'Developer', 'Administrator', 'Verification Officer'];

function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function UserModal({ mode, user, onClose, onSave }) {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: GLOBAL_ROLES.PROPERTY_OWNER,
    status: 'active',
    accountType: 'Buyer',
    verified: false,
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isEdit && user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'customer',
        status: user.status || 'active',
        accountType: user.accountType || 'Buyer',
        verified: user.verified || false,
        password: '',
        confirmPassword: '',
      });
    }
  }, [isEdit, user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleGeneratePassword = () => {
    const pwd = generatePassword();
    setForm(prev => ({ ...prev, password: pwd, confirmPassword: pwd }));
    navigator.clipboard?.writeText(pwd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.includes('@')) e.email = 'Valid email is required';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    if (!isEdit) {
      if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
      if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    onSave({
      ...(user || {}),
      id: user?.id || `user-${Date.now()}`,
      name: form.name,
      email: form.email,
      phone: form.phone,
      role: form.role,
      status: form.status,
      accountType: form.accountType,
      verified: form.verified,
      password: form.password, // Pass the generated password for creation
      joinedDate: user?.joinedDate || new Date().toISOString().split('T')[0],
      lastLogin: user?.lastLogin || '—',
      propertiesOwned: user?.propertiesOwned || 0,
      insurancePolicies: user?.insurancePolicies || 0,
      trustScore: user?.trustScore || null,
      recentActivity: user?.recentActivity || [],
    });
    setIsSaving(false);
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal} role="dialog" aria-modal="true"
        aria-label={isEdit ? 'Edit User' : 'Create User'}>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              {isEdit ? (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="8.5" cy="7" r="4"/>
                  <line x1="20" y1="8" x2="20" y2="14"/>
                  <line x1="23" y1="11" x2="17" y2="11"/>
                </svg>
              )}
            </div>
            <div>
              <h2 className={styles.title}>{isEdit ? 'Edit User' : 'Create New User'}</h2>
              <p className={styles.subtitle}>{isEdit ? `Editing ${user?.name}` : 'Add a new user to the platform'}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Form */}
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.body}>
            <div className={styles.grid}>
              {/* Full Name */}
              <div className={styles.field}>
                <label htmlFor="modal-name">Full Name <span className={styles.req}>*</span></label>
                <input id="modal-name" name="name" type="text" value={form.name}
                  onChange={handleChange} placeholder="John Adeyemi"
                  className={errors.name ? styles.inputError : ''} />
                {errors.name && <span className={styles.error}>{errors.name}</span>}
              </div>

              {/* Email */}
              <div className={styles.field}>
                <label htmlFor="modal-email">Email Address <span className={styles.req}>*</span></label>
                <input id="modal-email" name="email" type="email" value={form.email}
                  onChange={handleChange} placeholder="user@example.com"
                  className={errors.email ? styles.inputError : ''}
                  disabled={isEdit} />
                {errors.email && <span className={styles.error}>{errors.email}</span>}
                {isEdit && <span className={styles.hint}>Email cannot be changed</span>}
              </div>

              {/* Phone */}
              <div className={styles.field}>
                <label htmlFor="modal-phone">Phone Number <span className={styles.req}>*</span></label>
                <input id="modal-phone" name="phone" type="tel" value={form.phone}
                  onChange={handleChange} placeholder="+234 xxx xxx xxxx"
                  className={errors.phone ? styles.inputError : ''} />
                {errors.phone && <span className={styles.error}>{errors.phone}</span>}
              </div>

              {/* Role */}
              <div className={styles.field}>
                <label htmlFor="modal-role">Role <span className={styles.req}>*</span></label>
                <select id="modal-role" name="role" value={form.role} onChange={handleChange}>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>

              {/* Status */}
              <div className={styles.field}>
                <label htmlFor="modal-status">Status</label>
                <select id="modal-status" name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>

              {/* Account Type */}
              <div className={styles.field}>
                <label htmlFor="modal-accountType">Account Type</label>
                <select id="modal-accountType" name="accountType" value={form.accountType} onChange={handleChange}>
                  {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Verified toggle (edit only) */}
              {isEdit && (
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label className={styles.toggleLabel}>
                    <input type="checkbox" name="verified" checked={form.verified}
                      onChange={handleChange} className={styles.toggleInput} />
                    <span className={styles.toggleTrack}>
                      <span className={styles.toggleThumb} />
                    </span>
                    <span className={styles.toggleText}>
                      Email Verified
                      <span className={styles.toggleHint}>Mark this user's email as verified</span>
                    </span>
                  </label>
                </div>
              )}

              {/* Password fields (create only) */}
              {!isEdit && (
                <>
                  <div className={`${styles.field} ${styles.fieldFull}`}>
                    <div className={styles.labelRow}>
                      <label htmlFor="modal-password">Password <span className={styles.req}>*</span></label>
                      <button type="button" className={styles.generateBtn} onClick={handleGeneratePassword}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="11" width="20" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        {copied ? 'Copied!' : 'Generate'}
                      </button>
                    </div>
                    <div className={styles.passwordWrapper}>
                      <input id="modal-password" name="password" type={showPassword ? 'text' : 'password'}
                        value={form.password} onChange={handleChange} placeholder="••••••••"
                        className={errors.password ? styles.inputError : ''} />
                      <button type="button" className={styles.eyeBtn}
                        onClick={() => setShowPassword(v => !v)}>
                        {showPassword
                          ? <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          : <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                        }
                      </button>
                    </div>
                    {errors.password && <span className={styles.error}>{errors.password}</span>}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="modal-confirm">Confirm Password <span className={styles.req}>*</span></label>
                    <div className={styles.passwordWrapper}>
                      <input id="modal-confirm" name="confirmPassword"
                        type={showConfirm ? 'text' : 'password'}
                        value={form.confirmPassword} onChange={handleChange} placeholder="••••••••"
                        className={errors.confirmPassword ? styles.inputError : ''} />
                      <button type="button" className={styles.eyeBtn}
                        onClick={() => setShowConfirm(v => !v)}>
                        {showConfirm
                          ? <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          : <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                        }
                      </button>
                    </div>
                    {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={isSaving}>
              {isSaving ? (
                <><span className={styles.spinner} /> Saving...</>
              ) : (
                isEdit ? 'Save Changes' : 'Create User'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserModal;
