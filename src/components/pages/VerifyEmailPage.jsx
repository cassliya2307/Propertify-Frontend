import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './VerifyEmailPage.module.css';

function VerifyEmailPage() {
  const navigate = useNavigate();
  const { user, verifyEmail, isLoading } = useAuth();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [resendCount, setResendCount] = useState(0);
  const [canResend, setCanResend] = useState(false);

  // Redirect if not authenticated or already verified
  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    } else if (user.verified) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return; // Only allow digits

    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullCode = code.join('');

    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    const result = await verifyEmail(fullCode);
    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.error || 'Invalid verification code');
    }
  };

  const handleResend = () => {
    if (canResend) {
      // Simulate resending code
      setResendCount(prev => prev + 1);
      setCanResend(false);
      setError('');
      setCode(['', '', '', '', '', '']);

      // Reset resend button after 30 seconds
      setTimeout(() => setCanResend(true), 30000);
    }
  };

  if (!user) return null;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none">
            <path
              d="M2 12c0-4.97 3.46-9.06 8-9.9m0 19.8c-4.54-.84-8-4.93-8-9.9m20 0c0 4.97-3.46 9.06-8 9.9m0-19.8c4.54.84 8 4.93 8 9.9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h1 className={styles.title}>Verify Your Email</h1>
          <p className={styles.subtitle}>
            We sent a verification code to <strong>{user?.email}</strong>
          </p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.codeInput}>
            {code.map((digit, index) => (
              <input
                key={index}
                id={`code-${index}`}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={styles.digit}
                disabled={isLoading}
                autoFocus={index === 0}
                inputMode="numeric"
              />
            ))}
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={isLoading || code.join('').length !== 6}
          >
            {isLoading ? (
              <>
                <span className={styles.spinner}></span>
                Verifying...
              </>
            ) : (
              'Verify Email'
            )}
          </button>
        </form>

        <div className={styles.resend}>
          <p>Didn't receive the code?</p>
          <button
            type="button"
            className={styles.resendButton}
            onClick={handleResend}
            disabled={!canResend || isLoading}
          >
            {canResend ? 'Resend Code' : `Resend in ${30}s`}
          </button>
        </div>

        <p className={styles.help}>
          Having trouble? <a href="#" className={styles.link}>Contact support</a>
        </p>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
