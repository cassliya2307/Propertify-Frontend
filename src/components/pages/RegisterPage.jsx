import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './RegisterPage.module.css';

function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
    privacyAccepted: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');

  const errors = {};
  if (touched.fullName && !formData.fullName.trim()) errors.fullName = 'Full name is required';
  if (touched.email && !formData.email.includes('@')) errors.email = 'Valid email is required';
  if (touched.phone) {
    if (!formData.phone) {
      errors.phone = 'Phone number is required';
    } else if (!/^(\+234|0)[789][01]\d{8}$/.test(formData.phone.replace(/[\s-]/g, ''))) {
      errors.phone = 'Invalid format (e.g., 08012345678 or +2348012345678)';
    }
  }
  if (touched.password && formData.password.length < 8) errors.password = 'Password must be at least 8 characters';
  if (touched.confirmPassword && formData.password !== formData.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  if (touched.termsAccepted && !formData.termsAccepted) errors.termsAccepted = 'You must accept terms';
  if (touched.privacyAccepted && !formData.privacyAccepted) errors.privacyAccepted = 'You must accept privacy policy';

  const isValid =
    formData.fullName.trim() !== '' &&
    formData.email.includes('@') &&
    formData.phone &&
    /^(\+234|0)[789][01]\d{8}$/.test(formData.phone.replace(/[\s-]/g, '')) &&
    formData.password.length >= 8 &&
    formData.password === formData.confirmPassword &&
    formData.termsAccepted && formData.privacyAccepted;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) {
      setTouched({
        fullName: true, email: true, phone: true, password: true, confirmPassword: true, termsAccepted: true, privacyAccepted: true
      });
      return;
    }
    setSubmitError('');

    const [firstName, ...lastNameParts] = formData.fullName.trim().split(' ');
    const lastName = lastNameParts.join(' ') || 'Unknown';

    const result = await register({
      firstName,
      lastName,
      email: formData.email,
      phoneNumber: formData.phone.replace(/[\s-]/g, ''),
      password: formData.password,
    });

    if (result.success) {
      navigate('/login', { replace: true, state: { message: 'Registration successful! Please sign in.' } });
    } else {
      setSubmitError(result.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.leftSide} aria-label="PROPERTIFY branding">
        <div className={styles.leftContent}>
          <div className={styles.header}>
            <button type="button" className={styles.backButton} onClick={() => navigate('/')} aria-label="Back to homepage">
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
            <p className={styles.description}>Create your account to access our comprehensive property verification platform. Manage verifications, view trust scores, and protect your investments.</p>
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

      <section className={styles.rightSide} aria-label="Registration form">
        <div className={styles.formContainer}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Create Your Account</h2>
            <p className={styles.cardSubtitle}>Get instant access to property verification and trust scores.</p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="fullName">Full Name</label>
                <input id="fullName" type="text" name="fullName" value={formData.fullName}
                  onChange={handleChange} onBlur={handleBlur} placeholder="John Adeyemi"
                  className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                  disabled={isLoading}
                />
                {errors.fullName && <span className={styles.error}>{errors.fullName}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="reg-email">Email</label>
                <input id="reg-email" type="email" name="email" value={formData.email}
                  onChange={handleChange} onBlur={handleBlur} placeholder="you@company.com" autoComplete="email"
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                  disabled={isLoading}
                />
                {errors.email && <span className={styles.error}>{errors.email}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="phone">Phone Number</label>
                <input id="phone" type="tel" name="phone" value={formData.phone}
                  onChange={handleChange} onBlur={handleBlur} placeholder="+234 xxx xxx xxxx"
                  className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                  disabled={isLoading}
                />
                {errors.phone && <span className={styles.error}>{errors.phone}</span>}
              </div>

              <div className={styles.field}>
                <label htmlFor="reg-password">Password</label>
                <div className={styles.passwordWrapper}>
                  <input id="reg-password" type={showPassword ? 'text' : 'password'}
                    name="password" value={formData.password} onChange={handleChange} onBlur={handleBlur}
                    placeholder="••••••••" autoComplete="new-password"
                    className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                    disabled={isLoading}
                  />
                  <button type="button" className={styles.toggleButton} onClick={() => setShowPassword(v => !v)}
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
                    name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} onBlur={handleBlur}
                    placeholder="••••••••" autoComplete="new-password"
                    className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                    disabled={isLoading}
                  />
                  <button type="button" className={styles.toggleButton} onClick={() => setShowConfirm(v => !v)}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'} tabIndex={-1}>
                    {showConfirm
                      ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    }
                  </button>
                </div>
                {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
              </div>

              <div className={styles.field}>
                <label className={styles.checkboxLabel}>
                  <input type="checkbox" name="termsAccepted" checked={formData.termsAccepted}
                    onChange={handleChange} onBlur={handleBlur} className={styles.checkbox} disabled={isLoading}
                  />
                  <span>I accept the Terms and Conditions</span>
                </label>
                {errors.termsAccepted && <span className={styles.error}>{errors.termsAccepted}</span>}
              </div>

              <div className={styles.field}>
                <label className={styles.checkboxLabel}>
                  <input type="checkbox" name="privacyAccepted" checked={formData.privacyAccepted}
                    onChange={handleChange} onBlur={handleBlur} className={styles.checkbox} disabled={isLoading}
                  />
                  <span>I agree to the Privacy Policy</span>
                </label>
                {errors.privacyAccepted && <span className={styles.error}>{errors.privacyAccepted}</span>}
              </div>

              {submitError && <div className={styles.error}>{submitError}</div>}

              <button type="submit" className={styles.submitButton} disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className={styles.footer}>
              Already have an account?{' '}
              <button type="button" className={styles.signInLink} onClick={() => navigate('/login')} disabled={isLoading}>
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
