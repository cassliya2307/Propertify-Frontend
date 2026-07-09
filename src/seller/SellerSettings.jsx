import { useAuth } from '../contexts/AuthContext.jsx';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './SellerSettings.module.css';

function SellerSettings() {
  const { user } = useAuth();

  const handleSave = (e) => {
    e.preventDefault();
    alert('Profile preferences updated.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Account Settings"
        subtitle="Manage your profile settings, security parameters, and notification alerts."
      />

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Profile Details</h3>
        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.grid}>
            <div className={styles.field}>
              <label>Full Name</label>
              <input type="text" defaultValue={user?.name || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>Email Address</label>
              <input type="email" defaultValue={user?.email || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>Designation Role</label>
              <input type="text" value="Seller Account Member" readOnly />
            </div>
          </div>
          <button type="submit" className={styles.saveBtn}>
            Save Preferences
          </button>
        </form>
      </div>
    </div>
  );
}

export default SellerSettings;
