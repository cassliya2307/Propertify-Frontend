import { useState } from 'react';
import styles from './SignUpPage.module.css';

function SignUpPage({ onBack, onSignIn }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    accountType: 'Buyer',
    termsAccepted: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const accountTypes = [
    'Buyer',
    'Seller',
    'Lawyer',
    'Surveyor',
    'Insurance Officer',
    'Developer'
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.includes('@')) newErrors.email = 'Valid email is required';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.termsAccepted) newErrors.termsAccepted = 'You must accept the terms';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setTimeout(() => setIsLoading(false), 1500);
    }
  };

  const isFormValid = 
    formData.fullName &&
    formData.email.includes('@') &&
    formData.phone &&
    formData.password.length >= 8 &&
    formData.password === formData.confirmPassword &&
    formData.termsAccepted;

  return (
    <div className={styles.page}>
      {/* LEFT SIDE - BRANDING */}
      <section className={styles.leftSide} aria-label="PROPERTYIFY branding">
        <div className={styles.leftContent}>
          <div className={styles.header}>
            <button
              type="button"
              className={styles.backButton}
              onClick={onBack}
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
                  <path
                    d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8.5 12l2.5 2.5L15.5 9"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className={styles.badge}>Join Thousands of Verified Users</span>
            </div>

            <h1 className={styles.mainHeading}>Get Started with PROPERTYIFY Today.</h1>

            <p className={styles.description}>
              Create your account to access our comprehensive property verification platform. Manage verifications, view trust scores, and protect your investments.
            </p>
          </div>

          <div className={styles.benefitsSection}>
            <h3 className={styles.benefitsTitle}>Why join PROPERTYIFY?</h3>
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
                {[1,2,3].map(i => (
                  <div key={i} className={styles.avatar}></div>
                ))}
              </div>
              <span className={styles.avatarText}>3,000+ members</span>
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE - AUTH FORM */}
      <section className={styles.rightSide} aria-label="Registration form">
        <div className={styles.formContainer}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Create Your Account</h2>
            <p className={styles.cardSubtitle}>Get instant access to property verification and trust scores.</p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Adeyemi"
                  className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                />
                {errors.fullName && <span className={styles.error}>{errors.fullName}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                />
                {errors.email && <span className={styles.error}>{errors.email}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+234 xxx xxx xxxx"
                  className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                />
                {errors.phone && <span className={styles.error}>{errors.phone}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="accountType">Account Type</label>
                <select
                  id="accountType"
                  name="accountType"
                  value={formData.accountType}
                  onChange={handleChange}
                  className={styles.select}
                >
                  {accountTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="password">Password</label>
                <div className={styles.passwordWrapper}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                  />
                  <button
                    type="button"
                    className={styles.toggleButton}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && <span className={styles.error}>{errors.password}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className={styles.passwordWrapper}>
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                  />
                  <button
                    type="button"
                    className={styles.toggleButton}
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showConfirm ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    )}
                  </button>
                </div>
                {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
              </div>

              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleChange}
                  className={styles.checkbox}
                />
                <span>I accept the terms and privacy policy</span>
              </label>
              {errors.termsAccepted && <span className={styles.error}>{errors.termsAccepted}</span>}

              <button 
                type="submit" 
                className={styles.submitButton}
                disabled={!isFormValid || isLoading}
              >
                {isLoading ? (
                  <>
                    <span className={styles.spinner}></span>
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <p className={styles.footer}>
              Already have an account?{' '}
              <button
                type="button"
                className={styles.signInLink}
                onClick={onSignIn}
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

export default SignUpPage;
