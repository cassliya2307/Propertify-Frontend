import React, { useState } from 'react';
import styles from './RegistrySettings.module.css';

const NAV_ITEMS = [
  { key: 'profile',       label: 'Profile',          icon: '👤' },
  { key: 'security',      label: 'Security',         icon: '🔒' },
  { key: 'notifications', label: 'Notifications',    icon: '🔔' },
  { key: 'appearance',    label: 'Appearance',       icon: '🎨' },
  { key: 'system',        label: 'System',           icon: '⚙️' },
  { key: 'data',          label: 'Data & Privacy',   icon: '🛡️' },
];

const ACTIVE_SESSIONS = [
  { id: 1, device: 'Chrome on Windows 11', location: 'Lagos, Nigeria', ip: '197.211.54.22', lastActive: 'Now' },
  { id: 2, device: 'Safari on iPhone 15',  location: 'Abuja, Nigeria', ip: '41.58.123.9',   lastActive: '2 hours ago' },
  { id: 3, device: 'Firefox on macOS',     location: 'Port Harcourt, Nigeria', ip: '102.89.45.11', lastActive: 'Yesterday' },
];

const NOTIFICATION_GROUPS = [
  {
    group: 'Approvals',
    items: [
      { key: 'approvals_email',  label: 'Email notifications for new approvals' },
      { key: 'approvals_sms',   label: 'SMS alerts when approval is required' },
      { key: 'approvals_push',  label: 'Push notifications for approvals' },
    ],
  },
  {
    group: 'Certificates',
    items: [
      { key: 'certs_email', label: 'Email when a certificate is issued or expires' },
      { key: 'certs_push',  label: 'Push notifications for certificate events' },
    ],
  },
  {
    group: 'System',
    items: [
      { key: 'system_email',  label: 'Email for system maintenance notices' },
      { key: 'system_push',   label: 'Push notifications for system alerts' },
    ],
  },
];

export default function RegistrySettings() {
  const [activeSection, setActiveSection] = useState('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Profile state
  const [profile, setProfile] = useState({
    fullName: 'Mrs. Chioma Eze',
    employeeId: 'EMP-LG-00124',
    officeLocation: 'Lagos State Land Registry, Alausa',
    department: 'Title Registration Department',
    email: 'c.eze@registry.gov.ng',
    phone: '+234 809 012 3456',
    bio: 'Senior Registry Officer with over 12 years of experience in land title administration and verification.',
  });

  // Security state
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [twoFactor, setTwoFactor] = useState(true);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  // Notification toggles
  const [notifToggles, setNotifToggles] = useState({
    approvals_email: true,
    approvals_sms: false,
    approvals_push: true,
    certs_email: true,
    certs_push: true,
    system_email: true,
    system_push: false,
  });

  const handleProfileChange = (e) => {
    setProfile((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePasswordChange = (e) => {
    setPwError('');
    setPasswords((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    if (passwords.newPass.length < 8) {
      setPwError('Password must be at least 8 characters.');
      return;
    }
    setPwSuccess('Password changed successfully!');
    setPasswords({ current: '', newPass: '', confirm: '' });
    setTimeout(() => setPwSuccess(''), 3500);
  };

  const toggleNotif = (key) => {
    setNotifToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={styles.container}>
      <div className={styles.layout}>
        {/* ─── Sidebar Navigation ─────────────────── */}
        <nav className={styles.settingsNav}>
          <h2 className={styles.navTitle}>Settings</h2>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`${styles.navItem} ${activeSection === item.key ? styles.active : ''}`}
              onClick={() => setActiveSection(item.key)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span className={styles.navLabel}>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* ─── Content Area ───────────────────────── */}
        <main className={styles.content}>

          {/* ── Profile Section ────────────────────── */}
          {activeSection === 'profile' && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Profile</h2>
              <p className={styles.sectionDesc}>Update your personal and professional information</p>

              {/* Avatar Upload */}
              <div className={styles.avatarUpload}>
                <div className={styles.avatarCircle}>CE</div>
                <div className={styles.avatarInfo}>
                  <p className={styles.avatarName}>{profile.fullName}</p>
                  <p className={styles.avatarRole}>Registry Officer · {profile.department}</p>
                  <button className={styles.avatarBtn}>Upload New Photo</button>
                </div>
              </div>

              <form className={styles.form} onSubmit={handleProfileSave}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Full Name</label>
                    <input
                      className={styles.input}
                      type="text"
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleProfileChange}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Employee ID</label>
                    <input
                      className={`${styles.input} ${styles.readOnly}`}
                      type="text"
                      name="employeeId"
                      value={profile.employeeId}
                      readOnly
                    />
                  </div>
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Office Location</label>
                    <input
                      className={styles.input}
                      type="text"
                      name="officeLocation"
                      value={profile.officeLocation}
                      onChange={handleProfileChange}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Department</label>
                    <input
                      className={styles.input}
                      type="text"
                      name="department"
                      value={profile.department}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Email Address</label>
                    <input
                      className={styles.input}
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleProfileChange}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Phone Number</label>
                    <input
                      className={styles.input}
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                    />
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Bio</label>
                  <textarea
                    className={styles.textarea}
                    name="bio"
                    value={profile.bio}
                    onChange={handleProfileChange}
                    rows={4}
                    placeholder="Brief description about yourself and your role..."
                  />
                </div>
                <div className={styles.saveRow}>
                  <button type="submit" className={styles.saveBtn}>Save Changes</button>
                  {saveSuccess && <span className={styles.saveSuccess}>✓ Profile saved successfully!</span>}
                </div>
              </form>
            </section>
          )}

          {/* ── Security Section ────────────────────── */}
          {activeSection === 'security' && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Security</h2>
              <p className={styles.sectionDesc}>Manage your password, two-factor authentication, and active sessions</p>

              {/* Change Password */}
              <div className={styles.subSection}>
                <h3 className={styles.subSectionTitle}>Change Password</h3>
                <form className={styles.form} onSubmit={handlePasswordSubmit}>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Current Password</label>
                      <input
                        className={styles.input}
                        type="password"
                        name="current"
                        value={passwords.current}
                        onChange={handlePasswordChange}
                        placeholder="Enter current password"
                        required
                      />
                    </div>
                  </div>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>New Password</label>
                      <input
                        className={styles.input}
                        type="password"
                        name="newPass"
                        value={passwords.newPass}
                        onChange={handlePasswordChange}
                        placeholder="Minimum 8 characters"
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Confirm New Password</label>
                      <input
                        className={styles.input}
                        type="password"
                        name="confirm"
                        value={passwords.confirm}
                        onChange={handlePasswordChange}
                        placeholder="Repeat new password"
                        required
                      />
                    </div>
                  </div>
                  {pwError && <p className={styles.errorMsg}>{pwError}</p>}
                  {pwSuccess && <p className={styles.successMsg}>{pwSuccess}</p>}
                  <button type="submit" className={styles.saveBtn}>Update Password</button>
                </form>
              </div>

              {/* Two-Factor Auth */}
              <div className={styles.subSection}>
                <h3 className={styles.subSectionTitle}>Two-Factor Authentication</h3>
                <div className={styles.toggleRow}>
                  <div>
                    <p className={styles.toggleLabel}>Enable 2FA via SMS or Authenticator App</p>
                    <p className={styles.toggleDesc}>
                      Add an extra layer of security to your account.{' '}
                      {twoFactor ? (
                        <span className={styles.twoFAActive}>2FA is active</span>
                      ) : (
                        <span className={styles.twoFAInactive}>2FA is disabled</span>
                      )}
                    </p>
                  </div>
                  <label className={styles.toggle}>
                    <input
                      type="checkbox"
                      checked={twoFactor}
                      onChange={() => setTwoFactor((v) => !v)}
                    />
                    <span className={styles.toggleSlider}></span>
                  </label>
                </div>
              </div>

              {/* Active Sessions */}
              <div className={styles.subSection}>
                <div className={styles.sessionsHeader}>
                  <h3 className={styles.subSectionTitle}>Active Sessions</h3>
                  <button className={styles.revokeBtn}>Revoke All Sessions</button>
                </div>
                <div className={styles.sessionsList}>
                  {ACTIVE_SESSIONS.map((s) => (
                    <div key={s.id} className={styles.sessionCard}>
                      <div className={styles.sessionIcon}>💻</div>
                      <div className={styles.sessionInfo}>
                        <p className={styles.sessionDevice}>{s.device}</p>
                        <p className={styles.sessionMeta}>{s.location} · {s.ip} · {s.lastActive}</p>
                      </div>
                      {s.lastActive === 'Now' && (
                        <span className={styles.currentSession}>Current</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ── Notifications Section ───────────────── */}
          {activeSection === 'notifications' && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Notification Preferences</h2>
              <p className={styles.sectionDesc}>Choose how and when you receive notifications for registry activity</p>

              {NOTIFICATION_GROUPS.map((group) => (
                <div key={group.group} className={styles.notifGroup}>
                  <h3 className={styles.notifGroupTitle}>{group.group}</h3>
                  <div className={styles.notifItems}>
                    {group.items.map((item) => (
                      <div key={item.key} className={styles.toggleRow}>
                        <span className={styles.toggleLabel}>{item.label}</span>
                        <label className={styles.toggle}>
                          <input
                            type="checkbox"
                            checked={!!notifToggles[item.key]}
                            onChange={() => toggleNotif(item.key)}
                          />
                          <span className={styles.toggleSlider}></span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button className={styles.saveBtn} onClick={() => setSaveSuccess(true)}>
                Save Preferences
              </button>
              {saveSuccess && (
                <span className={styles.saveSuccess} style={{ marginLeft: 12 }}>
                  ✓ Preferences saved!
                </span>
              )}
            </section>
          )}

          {/* ── Appearance Section ──────────────────── */}
          {activeSection === 'appearance' && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Appearance</h2>
              <p className={styles.sectionDesc}>Customise the look and feel of the PROPERTYIFY portal</p>
              <div className={styles.themeOptions}>
                {['Light', 'Dark', 'System'].map((theme) => (
                  <div key={theme} className={`${styles.themeCard} ${theme === 'Light' ? styles.activeTheme : ''}`}>
                    <span className={styles.themeIcon}>{theme === 'Light' ? '☀️' : theme === 'Dark' ? '🌙' : '💻'}</span>
                    <span className={styles.themeLabel}>{theme}</span>
                    {theme === 'Light' && <span className={styles.themeActive}>Active</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── System Section ──────────────────────── */}
          {activeSection === 'system' && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>System</h2>
              <p className={styles.sectionDesc}>System configuration and administrative settings</p>
              <div className={styles.systemInfo}>
                <div className={styles.systemRow}><span>Portal Version</span><span>v2.4.1</span></div>
                <div className={styles.systemRow}><span>Environment</span><span>Production</span></div>
                <div className={styles.systemRow}><span>Registry API</span><span className={styles.statusActive}>Operational</span></div>
                <div className={styles.systemRow}><span>Last Sync</span><span>2026-07-08 09:00 WAT</span></div>
                <div className={styles.systemRow}><span>Database Status</span><span className={styles.statusActive}>Connected</span></div>
              </div>
            </section>
          )}

          {/* ── Data & Privacy Section ──────────────── */}
          {activeSection === 'data' && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Data & Privacy</h2>
              <p className={styles.sectionDesc}>Manage your data, privacy preferences and account deletion</p>
              <div className={styles.privacyOptions}>
                <div className={styles.privacyItem}>
                  <div>
                    <p className={styles.privacyTitle}>Download Your Data</p>
                    <p className={styles.privacyDesc}>Export all your account data and activity logs as a ZIP file.</p>
                  </div>
                  <button className={styles.saveBtn}>Request Export</button>
                </div>
                <div className={styles.privacyItem}>
                  <div>
                    <p className={styles.privacyTitle}>Activity Log Retention</p>
                    <p className={styles.privacyDesc}>Your activity logs are retained for 7 years per government policy.</p>
                  </div>
                  <span className={styles.retentionLabel}>7 Years</span>
                </div>
                <div className={`${styles.privacyItem} ${styles.dangerItem}`}>
                  <div>
                    <p className={styles.privacyTitle}>Delete Account</p>
                    <p className={styles.privacyDesc}>Permanently delete your account. This action cannot be undone.</p>
                  </div>
                  <button className={styles.deleteBtn}>Delete Account</button>
                </div>
              </div>
            </section>
          )}

        </main>
      </div>
    </div>
  );
}
