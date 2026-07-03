import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './DashboardPage.module.css';

function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.brand}>
            <span className={styles.logoIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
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
            <span className={styles.brandName}>PROPERTYIFY</span>
          </div>

          <div className={styles.userMenu}>
            <span className={styles.userEmail}>{user?.email}</span>
            <button className={styles.logoutButton} onClick={handleLogout}>
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          <section className={styles.welcome}>
            <h1 className={styles.title}>Welcome to your Dashboard</h1>
            <p className={styles.subtitle}>
              Hi {user?.name}! You're all set to start managing your property verifications.
            </p>
          </section>

          <div className={styles.grid}>
            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <h3 className={styles.cardTitle}>New Verification</h3>
              <p className={styles.cardText}>Start a new property verification request</p>
              <a href="#" className={styles.cardLink}>Get Started →</a>
            </div>

            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v20M2 12h20"/>
                  <circle cx="12" cy="12" r="10"/>
                </svg>
              </div>
              <h3 className={styles.cardTitle}>View Properties</h3>
              <p className={styles.cardText}>Browse your verified properties and trust scores</p>
              <a href="#" className={styles.cardLink}>View All →</a>
            </div>

            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2zm0 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v10m-6 0a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>
                </svg>
              </div>
              <h3 className={styles.cardTitle}>Analytics</h3>
              <p className={styles.cardText}>View detailed insights and analytics dashboard</p>
              <a href="#" className={styles.cardLink}>View Analytics →</a>
            </div>

            <div className={styles.card}>
              <div className={styles.cardIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
              </div>
              <h3 className={styles.cardTitle}>Documents</h3>
              <p className={styles.cardText}>Manage and upload property documents securely</p>
              <a href="#" className={styles.cardLink}>Manage Documents →</a>
            </div>
          </div>

          <section className={styles.stats}>
            <h2 className={styles.statsTitle}>Your Statistics</h2>
            <div className={styles.statGrid}>
              <div className={styles.stat}>
                <div className={styles.statValue}>0</div>
                <div className={styles.statLabel}>Properties Verified</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statValue}>0</div>
                <div className={styles.statLabel}>Pending Verifications</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statValue}>0</div>
                <div className={styles.statLabel}>Documents Uploaded</div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default DashboardPage;
