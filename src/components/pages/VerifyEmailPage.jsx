import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './VerifyEmailPage.module.css';

function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { verifyEmail } = useAuth();
  
  const [status, setStatus] = useState(token ? 'loading' : 'missing'); // 'missing', 'loading', 'success', 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const didRun = useRef(false);

  useEffect(() => {
    if (!token) return;

    if (didRun.current) return;
    didRun.current = true;

    async function doVerify() {
      const res = await verifyEmail(token);
      if (res.success) {
        setStatus('success');
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
      } else {
        setStatus('error');
        setErrorMsg(res.error || 'Verification failed. The link might be expired or invalid.');
      }
    }
    doVerify();
  }, [token, verifyEmail, navigate]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none">
            {status === 'success' ? (
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            ) : status === 'error' || status === 'missing' ? (
              <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M2 12c0-4.97 3.46-9.06 8-9.9m0 19.8c-4.54-.84-8-4.93-8-9.9m20 0c0 4.97-3.46 9.06-8 9.9m0-19.8c4.54.84 8 4.93 8 9.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
          <h1 className={styles.title}>Email Verification</h1>
        </div>

        <div className={styles.content}>
          {status === 'missing' && (
            <p className={styles.subtitle}>
              No verification token found. Please check your email for the verification link.
            </p>
          )}

          {status === 'loading' && (
            <div className={styles.loadingContainer}>
              <span className={styles.spinner}></span>
              <p>Verifying your email address, please wait...</p>
            </div>
          )}

          {status === 'success' && (
            <div className={styles.successContainer}>
              <p>Your email has been successfully verified!</p>
              <p>Redirecting you to login...</p>
            </div>
          )}

          {status === 'error' && (
            <div className={styles.errorContainer}>
              <div className={styles.error}>{errorMsg}</div>
              <button className={styles.submitButton} onClick={() => navigate('/login')}>
                Go to Login
              </button>
            </div>
          )}
        </div>

        <p className={styles.help}>
          Having trouble? <a href="#" className={styles.link}>Contact support</a>
        </p>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
