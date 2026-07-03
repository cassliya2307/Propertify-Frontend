import { footerColumns } from '../../data/footer.js';
import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerGrid}>
          <div>
            <div className={styles.footerBrand}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                <path
                  d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  style={{ color: 'var(--color-text-on-dark)' }}
                />
              </svg>
              <span>
                <span className={styles.footerBrandName}>PROPERTIFY</span>
                <span className={styles.footerBrandSub}>
                  Multi-Purpose Verification Agency
                </span>
              </span>
            </div>
            <p className={styles.footerText}>{footerColumns[0].text}</p>

            <div className={styles.footerSocial}>
              {['twitter', 'facebook', 'instagram'].map((s) => (
                <a key={s} href="#" className={styles.footerSocialLink} aria-label={s}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <circle cx="12" cy="12" r="10" opacity="0.001" />
                    <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {footerColumns.slice(1).map((col) => (
            <div key={col.title}>
              <h4 className={styles.footerColumnTitle}>{col.title}</h4>
              <div className={styles.footerLinkList}>
                {col.items.map((item) => (
                  <a key={item} href="#" className={styles.footerLink}>
                    {item}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footerBottom}>
          <span>© 2024 Propertify. All rights reserved.</span>
          <div className={styles.footerBottomLinks}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;