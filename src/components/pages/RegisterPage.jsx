import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './RegisterPage.module.css';

const ROLES_LIST = [
  {
    id: 'Buyer',
    title: 'Buyer',
    description: 'Search and acquire verified property assets with secured escrow.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    )
  },
  {
    id: 'Seller',
    title: 'Seller',
    description: 'List properties, update values, and request certifications.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    )
  },
  {
    id: 'Verification Officer',
    title: 'Verification Officer',
    description: 'Audit ownership files, assign inspections, and verify asset statuses.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
    )
  },
  {
    id: 'Inspector',
    title: 'Inspector',
    description: 'Conduct boundary surveys, GPS matching, and site boundary audits.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
      </svg>
    )
  },
  {
    id: 'Lawyer',
    title: 'Lawyer',
    description: 'Conduct legal search audits, review court filings, and liens.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    )
  },
  {
    id: 'Registry Officer',
    title: 'Registry Officer',
    description: 'Official land registry verification and title deed authorizations.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
        <line x1="9" y1="22" x2="9" y2="16"/>
        <line x1="15" y1="22" x2="15" y2="16"/>
      </svg>
    )
  }
];

function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const validateStep1 = () => {
    const e = {};
    if (!formData.fullName.trim()) e.fullName = 'Full name is required';
    if (!formData.email.includes('@')) e.email = 'Valid email is required';
    if (!formData.phone) e.phone = 'Phone number is required';
    if (formData.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!formData.termsAccepted) e.termsAccepted = 'You must accept the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) return;
    setSubmitError('');

    const result = await register({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      accountType: selectedRole,
      password: formData.password,
    });

    if (result.success) {
      navigate('/verify-email', { replace: true });
    } else {
      setSubmitError(result.error || 'Registration failed. Please try again.');
    }
  };

  const isStep1Valid =
    formData.fullName &&
    formData.email.includes('@') &&
    formData.phone &&
    formData.password.length >= 8 &&
    formData.password === formData.confirmPassword &&
    formData.termsAccepted;

  return (
    <div className={styles.page}>
      {/* LEFT SIDE */}
      <section className={styles.leftSide} aria-label="PROPERTIFY branding">
        <div className={styles.leftContent}>
          <div className={styles.header}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => navigate('/')}
              aria-label="Back to homepage"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </button>
          </div>

          <div className={styles.branding}>
            <div className={styles.logoGroup}>
              <span className={styles.logoIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="32" height="32" fill="none">
                  <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                  <path d="M8.5 12l2.5 2.5L15.5 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className={styles.badge}>Join Thousands of Verified Users</span>
            </div>
            <h1 className={styles.mainHeading}>Get Started with PROPERTIFY Today.</h1>
            <p className={styles.description}>
              Create your account to access our comprehensive property verification platform. Manage verifications, view trust scores, and protect your investments.
            </p>
          </div>

          <div className={styles.benefitsSection}>
            <h3 className={styles.benefitsTitle}>Why join PROPERTIFY?</h3>
            <ul className={styles.benefitsList}>
              <li>Instant property verification</li>
              <li>Comprehensive risk assessment</li>
              <li>Secure document storage</li>
              <li>Insurance integration</li>
              <li>24/7 Expert support</li>
            </ul>
          </div>

          <div className={styles.ctaSection}>
            <p className={styles.ctaText}>Join thousands of property professionals</p>
            <div className={styles.avatarGroup}>
              <div className={styles.avatars}>
                {[1, 2, 3].map(i => <div key={i} className={styles.avatar} />)}
              </div>
              <span className={styles.avatarText}>3,000+ members</span>
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE */}
      <section className={styles.rightSide} aria-label="Registration form">
        <div className={styles.formContainer}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>
              {step === 1 ? 'Create Your Account' : 'Choose Your Enterprise Role'}
            </h2>
            <p className={styles.cardSubtitle}>
              {step === 1 
                ? 'Get instant access to property verification and trust scores.'
                : 'Select the role matching your workflow. You cannot continue until a role is selected.'
              }
            </p>

            {step === 1 ? (
              <form className={styles.form} onSubmit={handleNext}>
                <div className={styles.field}>
                  <label htmlFor="fullName">Full Name</label>
                  <input id="fullName" type="text" name="fullName" value={formData.fullName}
                    onChange={handleChange} placeholder="John Adeyemi"
                    className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                    disabled={isLoading}
                  />
                  {errors.fullName && <span className={styles.error}>{errors.fullName}</span>}
                </div>

                <div className={styles.field}>
                  <label htmlFor="reg-email">Email</label>
                  <input id="reg-email" type="email" name="email" value={formData.email}
                    onChange={handleChange} placeholder="you@company.com" autoComplete="email"
                    className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                    disabled={isLoading}
                  />
                  {errors.email && <span className={styles.error}>{errors.email}</span>}
                </div>

                <div className={styles.field}>
                  <label htmlFor="phone">Phone Number</label>
                  <input id="phone" type="tel" name="phone" value={formData.phone}
                    onChange={handleChange} placeholder="+234 xxx xxx xxxx"
                    className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                    disabled={isLoading}
                  />
                  {errors.phone && <span className={styles.error}>{errors.phone}</span>}
                </div>

                <div className={styles.field}>
                  <label htmlFor="reg-password">Password</label>
                  <div className={styles.passwordWrapper}>
                    <input id="reg-password" type={showPassword ? 'text' : 'password'}
                      name="password" value={formData.password} onChange={handleChange}
                      placeholder="••••••••" autoComplete="new-password"
                      className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                      disabled={isLoading}
                    />
                    <button type="button" className={styles.toggleButton}
                      onClick={() => setShowPassword(v => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'} tabIndex={-1}>
                      {showPassword
                        ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      }
                    </button>
                  </div>
                  {errors.password && <span className={styles.error}>{errors.password}</span>}
                </div>

                <div className={styles.field}>
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <div className={styles.passwordWrapper}>
                    <input id="confirmPassword" type={showConfirm ? 'text' : 'password'}
                      name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                      placeholder="••••••••" autoComplete="new-password"
                      className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                      disabled={isLoading}
                    />
                    <button type="button" className={styles.toggleButton}
                      onClick={() => setShowConfirm(v => !v)}
                      aria-label={showConfirm ? 'Hide password' : 'Show password'} tabIndex={-1}>
                      {showConfirm
                        ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      }
                    </button>
                  </div>
                  {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
                </div>

                <label className={styles.checkboxLabel}>
                  <input type="checkbox" name="termsAccepted" checked={formData.termsAccepted}
                    onChange={handleChange} className={styles.checkbox} disabled={isLoading}
                  />
                  <span>I accept the terms and privacy policy</span>
                </label>
                {errors.termsAccepted && <span className={styles.error}>{errors.termsAccepted}</span>}

                <button type="submit" className={styles.submitButton} disabled={!isStep1Valid || isLoading}>
                  Next: Select Role
                </button>
              </form>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.rolesGrid}>
                  {ROLES_LIST.map((role) => {
                    const isActive = selectedRole === role.id;
                    return (
                      <div
                        key={role.id}
                        className={`${styles.roleCard} ${isActive ? styles.roleCardActive : ''}`}
                        onClick={() => setSelectedRole(role.id)}
                      >
                        <div className={styles.roleCardIcon}>
                          {role.icon}
                        </div>
                        <h3 className={styles.roleCardTitle}>{role.title}</h3>
                        <p className={styles.roleCardDesc}>{role.description}</p>
                      </div>
                    );
                  })}
                </div>

                {submitError && <div className={styles.error}>{submitError}</div>}

                <div className={styles.btnRow}>
                  <button
                    type="button"
                    className={styles.backStepBtn}
                    onClick={() => setStep(1)}
                    disabled={isLoading}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={!selectedRole || isLoading}
                  >
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </button>
                </div>
              </form>
            )}

            <p className={styles.footer}>
              Already have an account?{' '}
              <button type="button" className={styles.signInLink}
                onClick={() => navigate('/login')} disabled={isLoading}
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default RegisterPage;
