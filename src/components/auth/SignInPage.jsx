import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './SignInPage.module.css';
import TrustPanel from './TrustPanel.jsx';

function SignInPage({ onBack, onSignUp }) {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const isValid = email.includes('@') && password.length >= 8;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isValid) {
      const result = await login(email, password);
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setError(result.error || 'Login failed. Please try again.');
      }
    }
  };

  const handleSignUp = () => {
    navigate('/register');
  };

  return (
    <div className={styles.page}>
      {/* LEFT SIDE - 55% */}
      <section className={styles.leftSide} aria-label="PROPERTYIFY branding and trust metrics">
        <div className={styles.leftContent}>
          <div className={styles.header}>
            <button
              type="button"
              className={styles.backButton}
              onClick={onBack || (() => navigate('/'))}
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
              <span className={styles.badge}>Trusted Property Verification Platform</span>
            </div>

            <h1 className={styles.mainHeading}>Secure Property Transactions Start Here.</h1>

            <p className={styles.description}>
              Sign in to securely manage property verifications, trust scores, insurance policies and ownership records from one unified dashboard.
            </p>
          </div>

          <TrustPanel />

          <div className={styles.trustedSection}>
            <p className={styles.trustedLabel}>Trusted by</p>
            <ul className={styles.trustedList}>
              <li>Banks</li>
              <li>Property Developers</li>
              <li>Law Firms</li>
              <li>Insurance Companies</li>
              <li>Government Agencies</li>
            </ul>
          </div>
        </div>
      </section>

      {/* RIGHT SIDE - 45% */}
      <section className={styles.rightSide} aria-label="Authentication form">
        <div className={styles.formContainer}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Welcome Back</h2>
            <p className={styles.cardSubtitle}>Sign in to continue to your PROPERTYIFY account.</p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className={styles.input}
                  disabled={isLoading}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="password">Password</label>
                <div className={styles.passwordWrapper}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={styles.input}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className={styles.toggleButton}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                    disabled={isLoading}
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
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <div className={styles.options}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={() => setRemember(!remember)}
                    className={styles.checkbox}
                    disabled={isLoading}
                  />
                  <span>Remember me</span>
                </label>
                <a href="#" className={styles.forgotLink}>
                  Forgot password?
                </a>
              </div>

              <button 
                type="submit" 
                className={styles.submitButton}
                disabled={!isValid || isLoading}
              >
                {isLoading ? (
                  <>
                    <span className={styles.spinner}></span>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>

              <div className={styles.divider}>
                <span>OR</span>
              </div>

              <div className={styles.socialButtons}>
                <button type="button" className={styles.socialButton} onClick={(e) => e.preventDefault()} disabled={isLoading}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
                <button type="button" className={styles.socialButton} onClick={(e) => e.preventDefault()} disabled={isLoading}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.4 24v-11.85H8.1V8.41h3.3V6.28c0-3.27 2-5.08 4.95-5.08 1.41 0 2.63.1 2.98.15v3.45h-2.05c-1.6 0-1.91.76-1.91 1.88v2.47h3.82l-.5 3.74h-3.32V24"/>
                  </svg>
                  Continue with Microsoft
                </button>
              </div>
            </form>

            <p className={styles.footerText}>
              Don't have an account?{' '}
              <button
                type="button"
                className={styles.createAccountLink}
                onClick={handleSignUp || (() => navigate('/register'))}
                disabled={isLoading}
              >
                Create Account
              </button>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SignInPage;
