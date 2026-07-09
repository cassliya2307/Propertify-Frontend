import { useAuth } from '../contexts/AuthContext.jsx';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './InspectorSettings.module.css';

function InspectorSettings() {
  const { user } = useAuth();

  const handleSave = (e) => {
    e.preventDefault();
    alert('Inspector credentials updated.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Settings"
        subtitle="Manage your field credentials, sync status, and system alerts rules."
      />

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Inspector Profile Details</h3>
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
              <label>Verification Role</label>
              <input type="text" value="Certified Field Inspector" readOnly />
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

export default InspectorSettings;
