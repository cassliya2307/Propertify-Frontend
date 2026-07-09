import { useAuth } from '../contexts/AuthContext.jsx';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './OfficerSettings.module.css';

function OfficerSettings() {
  const { user } = useAuth();

  const handleSave = (e) => {
    e.preventDefault();
    alert('Officer workspace settings saved.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Account Settings"
        subtitle="Manage your officer credentials, notifications rules, or coordinate pegs search preference keys."
      />

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Auditor Profile Details</h3>
        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.grid}>
            <div className={styles.field}>
              <label>Auditor Name</label>
              <input type="text" defaultValue={user?.name || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>Auditor Email</label>
              <input type="email" defaultValue={user?.email || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>Filing Role</label>
              <input type="text" value="Assigned Verification Officer" readOnly />
            </div>
          </div>
          <button type="submit" className={styles.saveBtn}>
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}

export default OfficerSettings;
