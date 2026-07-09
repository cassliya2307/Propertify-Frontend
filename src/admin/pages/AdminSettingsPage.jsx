import { useState } from 'react';
import styles from './DashboardOverview.module.css';

function SettingRow({ label, description, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--color-border)' }}>
      <div>
        <p style={{ margin: 0, fontWeight: 500, fontSize: '14px', color: 'var(--color-text)' }}>{label}</p>
        {description && <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'var(--color-muted)' }}>{description}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
        background: checked ? 'var(--color-primary, #2563eb)' : 'var(--color-border)',
        position: 'relative', transition: 'background 0.2s',
      }}
    >
      <span style={{
        position: 'absolute', top: 3, left: checked ? 22 : 3, width: 18, height: 18,
        borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)'
      }} />
    </button>
  );
}

function AdminSettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [twoFA, setTwoFA] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const handleSave = () => alert('Admin settings saved successfully.');

  return (
    <div className={styles.container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className={styles.title}>Platform Settings</h1>
          <p className={styles.subtitle}>Configure global platform preferences, security policies, and system behavior.</p>
        </div>
        <button
          onClick={handleSave}
          style={{ padding: '8px 20px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 8, fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
        >
          Save Changes
        </button>
      </div>

      {/* Security Settings */}
      <div style={{ background: 'var(--color-surface)', borderRadius: 12, border: '1px solid var(--color-border)', padding: '20px 24px', marginTop: 24 }}>
        <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Security & Access</h3>
        <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--color-muted)' }}>Manage authentication and access control policies.</p>

        <SettingRow label="Two-Factor Authentication" description="Require 2FA for all admin accounts">
          <Toggle checked={twoFA} onChange={setTwoFA} />
        </SettingRow>
        <SettingRow label="Session Timeout" description="Auto-logout inactive sessions after">
          <select style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: '13px' }}>
            <option>30 minutes</option>
            <option>1 hour</option>
            <option>4 hours</option>
            <option>8 hours</option>
          </select>
        </SettingRow>
        <SettingRow label="IP Whitelist" description="Restrict admin access to specific IPs">
          <button style={{ padding: '6px 14px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'none', color: 'var(--color-primary)', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}>
            Manage IPs
          </button>
        </SettingRow>
      </div>

      {/* Notifications */}
      <div style={{ background: 'var(--color-surface)', borderRadius: 12, border: '1px solid var(--color-border)', padding: '20px 24px', marginTop: 16 }}>
        <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>Notifications</h3>
        <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--color-muted)' }}>Control how platform alerts are delivered to administrators.</p>

        <SettingRow label="Email Alerts" description="Receive critical alerts via email">
          <Toggle checked={emailAlerts} onChange={setEmailAlerts} />
        </SettingRow>
        <SettingRow label="SMS Alerts" description="Receive urgent notifications via SMS">
          <Toggle checked={smsAlerts} onChange={setSmsAlerts} />
        </SettingRow>
      </div>

      {/* System */}
      <div style={{ background: 'var(--color-surface)', borderRadius: 12, border: '1px solid var(--color-border)', padding: '20px 24px', marginTop: 16 }}>
        <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600, color: 'var(--color-text)' }}>System</h3>
        <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--color-muted)' }}>Manage system-level behavior and maintenance scheduling.</p>

        <SettingRow label="Automatic Backups" description="Daily automated database and state backups">
          <Toggle checked={autoBackup} onChange={setAutoBackup} />
        </SettingRow>
        <SettingRow label="Maintenance Mode" description="Take platform offline for scheduled maintenance">
          <Toggle checked={maintenanceMode} onChange={setMaintenanceMode} />
        </SettingRow>
        <SettingRow label="API Rate Limiting" description="Max requests per user per minute">
          <select style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: '13px' }}>
            <option>100 req/min</option>
            <option>200 req/min</option>
            <option>500 req/min</option>
            <option>Unlimited</option>
          </select>
        </SettingRow>
      </div>

      {/* Danger Zone */}
      <div style={{ background: '#fff5f5', borderRadius: 12, border: '1px solid #fca5a5', padding: '20px 24px', marginTop: 16 }}>
        <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600, color: '#dc2626' }}>Danger Zone</h3>
        <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#ef4444' }}>Irreversible system actions — use with extreme caution.</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => alert('Purge function disabled in this demo environment.')}
            style={{ padding: '8px 16px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
          >
            Purge Cache
          </button>
          <button
            onClick={() => alert('Database reset is disabled in production environment.')}
            style={{ padding: '8px 16px', background: 'none', color: '#dc2626', border: '1px solid #dc2626', borderRadius: 8, fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
          >
            Reset Database
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminSettingsPage;
