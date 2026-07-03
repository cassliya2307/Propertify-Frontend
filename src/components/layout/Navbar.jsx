import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './Navbar.module.css';

const navLinks = [
  { label: 'Home', href: '/', active: true },
  { label: 'Verification', href: '#verification' },
  { label: 'Insurance', href: '#insurance' },
  { label: 'Trust Score', href: '#trust-score' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();

  const handleSignIn = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={styles.navbar}>
      <div className={`container ${styles.navbarInner}`}>
        <a href="/" className={styles.navbarBrand}>
          <span className={styles.navbarLogo} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
              <path
                d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z"
                stroke="currentColor"
                strokeWidth="1.6"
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
          <span className={styles.navbarBrandText}>
            <span className={styles.navbarBrandName}>PROPERTIFY</span>
            <span className={styles.navbarBrandSub}>Multi-Purpose Verification Agency</span>
          </span>
        </a>

        <nav className={styles.navbarLinks} aria-label="Main">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`${styles.navbarLink} ${location.pathname === link.href ? styles.navbarLinkActive : ''}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className={styles.navbarActions}>
          {!isAuthenticated ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={handleSignIn}>
                Sign In
              </button>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={() => navigate('/register')}
              >
                Start Verification
              </button>
            </>
          ) : (
            <>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => navigate('/dashboard')}
              >
                Dashboard
              </button>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={handleLogout}
              >
                Log Out
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;