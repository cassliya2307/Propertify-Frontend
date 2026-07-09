import StatusBadge from './StatusBadge.jsx';
import RoleBadge from './RoleBadge.jsx';
import styles from './ProfileDrawer.module.css';

function getInitials(name = '') {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

function getAvatarColor(name = '') {
  const colors = ['#2D6A4F','#2563EB','#7C3AED','#EA580C','#0891B2','#BE185D','#16A34A','#B45309'];
  let hash = 0;
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function InfoRow({ label, value, mono }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={`${styles.infoValue} ${mono ? styles.mono : ''}`}>{value || '—'}</span>
    </div>
  );
}

function ProfileDrawer({ user, onClose, onEdit, onDelete }) {
  if (!user) return null;

  const avatarColor = getAvatarColor(user.name);
  const trustColor = user.trustScore >= 80 ? '#16A34A' : user.trustScore >= 60 ? '#CA8A04' : '#DC2626';

  return (
    <>
      <div className={styles.overlay} onClick={onClose} aria-hidden="true" />
      <aside className={styles.drawer} aria-label="User profile">

        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.headerTitle}>User Profile</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close profile">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          {/* Avatar + identity */}
          <div className={styles.identity}>
            <div className={styles.avatar} style={{ backgroundColor: avatarColor }}>
              {getInitials(user.name)}
            </div>
            <div className={styles.identityInfo}>
              <h3 className={styles.userName}>{user.name}</h3>
              <p className={styles.userEmail}>{user.email}</p>
              <div className={styles.badges}>
                <RoleBadge role={user.role} />
                <StatusBadge status={user.status} />
              </div>
            </div>
          </div>

          {/* Trust score bar (customers only) */}
          {user.trustScore !== null && (
            <div className={styles.scoreSection}>
              <div className={styles.scoreHeader}>
                <span className={styles.scoreLabel}>Trust Score</span>
                <span className={styles.scoreValue} style={{ color: trustColor }}>{user.trustScore}</span>
              </div>
              <div className={styles.scoreTrack}>
                <div
                  className={styles.scoreBar}
                  style={{
                    width: `${user.trustScore}%`,
                    backgroundColor: trustColor,
                  }}
                />
              </div>
            </div>
          )}

          {/* Contact info */}
          <section className={styles.section}>
            <h4 className={styles.sectionTitle}>Contact Information</h4>
            <InfoRow label="Email" value={user.email} />
            <InfoRow label="Phone" value={user.phone} />
            <InfoRow label="Location" value={user.location} />
          </section>

          {/* Account info */}
          <section className={styles.section}>
            <h4 className={styles.sectionTitle}>Account Details</h4>
            <InfoRow label="User ID" value={user.id} mono />
            <InfoRow label="Account Type" value={user.accountType} />
            <InfoRow label="Date Joined" value={new Date(user.joinedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })} />
            <InfoRow label="Last Login" value={user.lastLogin} />
            <InfoRow
              label="Verification"
              value={
                <span className={`${styles.verifiedChip} ${user.verified ? styles.verifiedYes : styles.verifiedNo}`}>
                  {user.verified ? 'Verified' : 'Pending'}
                </span>
              }
            />
          </section>

          {/* Stats (customers only) */}
          {user.role === 'customer' && (
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Activity Summary</h4>
              <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                  <span className={styles.statValue}>{user.propertiesOwned}</span>
                  <span className={styles.statLabel}>Properties</span>
                </div>
                <div className={styles.statCard}>
                  <span className={styles.statValue}>{user.insurancePolicies}</span>
                  <span className={styles.statLabel}>Policies</span>
                </div>
              </div>
            </section>
          )}

          {/* Recent activity */}
          {user.recentActivity?.length > 0 && (
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Recent Activity</h4>
              <div className={styles.activityList}>
                {user.recentActivity.map((item, i) => (
                  <div key={i} className={styles.activityItem}>
                    <div className={styles.activityDot} />
                    <div className={styles.activityContent}>
                      <p className={styles.activityText}>{item.text}</p>
                      <span className={styles.activityTime}>{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer actions */}
        <div className={styles.footer}>
          <button className={styles.editBtn} onClick={() => onEdit(user)}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit User
          </button>
          <button className={styles.deleteBtn} onClick={() => onDelete(user)}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
            Delete
          </button>
        </div>
      </aside>
    </>
  );
}

export default ProfileDrawer;
