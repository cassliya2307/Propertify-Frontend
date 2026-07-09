import styles from './RoleBadge.module.css';

const ROLE_CONFIG = {
  admin:    { label: 'Admin',    style: 'admin' },
  officer:  { label: 'Officer',  style: 'officer' },
  customer: { label: 'Customer', style: 'customer' },
};

function RoleBadge({ role }) {
  const config = ROLE_CONFIG[role] || { label: role, style: 'customer' };
  return (
    <span className={`${styles.badge} ${styles[config.style]}`}>
      {config.label}
    </span>
  );
}

export default RoleBadge;
