import { Link, useLocation } from 'react-router-dom';
import styles from './PortalBreadcrumb.module.css';

function PortalBreadcrumb() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  if (pathnames.length === 0) return null;

  return (
    <nav className={styles.nav} aria-label="Breadcrumb">
      <ol className={styles.list}>
        <li className={styles.item}>
          <Link to={`/${pathnames[0]}`} className={styles.link}>
            Home
          </Link>
        </li>
        {pathnames.slice(1).map((value, index) => {
          const to = `/${pathnames.slice(0, index + 2).join('/')}`;
          const isLast = index === pathnames.length - 2;
          const formattedLabel = value
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

          return (
            <li key={to} className={styles.item}>
              <span className={styles.separator}>/</span>
              {isLast ? (
                <span className={styles.current} aria-current="page">
                  {formattedLabel}
                </span>
              ) : (
                <Link to={to} className={styles.link}>
                  {formattedLabel}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default PortalBreadcrumb;
