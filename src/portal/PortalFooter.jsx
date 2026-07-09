import styles from './PortalFooter.module.css';

function PortalFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <span className={styles.copy}>
        &copy; {currentYear} PROPERTYIFY. All rights reserved. Secure Property Escrow & Verification Portal.
      </span>
      <div className={styles.links}>
        <a href="#terms" className={styles.link}>Terms of Service</a>
        <a href="#privacy" className={styles.link}>Privacy Policy</a>
        <a href="#help" className={styles.link}>Support Helpdesk</a>
      </div>
    </footer>
  );
}

export default PortalFooter;
