import { useAuth } from '../contexts/AuthContext.jsx';
import PortalHeader from '../portal/PortalHeader.jsx';
import styles from './LawyerSettings.module.css';

function LawyerSettings() {
  const { user } = useAuth();

  const handleSave = (e) => {
    e.preventDefault();
    alert('Legal credentials updated.');
  };

  return (
    <div className={styles.container}>
      <PortalHeader
        title="Settings"
        subtitle="Manage legal practitioner registry certificates, firm preferences, and system alerts rules."
      />

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Legal Profile Details</h3>
        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.grid}>
            <div className={styles.field}>
              <label>Counsel Name</label>
              <input type="text" defaultValue={user?.name || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>Counsel Email</label>
              <input type="email" defaultValue={user?.email || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>Legal Firm / chamber</label>
              <input type="text" defaultValue="Aluko & Oyebode Chambers" />
            </div>
            <div className={styles.field}>
              <label>Bar Certificate Number</label>
              <input type="text" defaultValue="N-120-431-L" />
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

export default LawyerSettings;
