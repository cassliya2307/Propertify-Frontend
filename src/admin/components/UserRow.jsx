import { useState, useRef, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import RoleBadge from './RoleBadge.jsx';
import styles from './UserRow.module.css';

function getInitials(name) {
  const safeName = name || 'Unknown';
  return safeName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

function getAvatarColor(name) {
  const safeName = name || 'Unknown';
  const colors = ['#2D6A4F','#2563EB','#7C3AED','#EA580C','#0891B2','#BE185D','#16A34A','#B45309'];
  let hash = 0;
  for (const ch of safeName) hash = ch.charCodeAt(0) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function UserRow({ user, onView, onEdit, onDelete, onDeactivate, onResetPassword, onAssignRole }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const initials = getInitials(user.name);
  const avatarColor = getAvatarColor(user.name);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (callback) => {
    callback(user);
    setShowDropdown(false);
  };

  const isSuspended = user.status === 'suspended';

  return (
    <tr className={styles.row}>
      {/* Avatar + Name */}
      <td className={styles.nameCell}>
        <button className={styles.nameBtn} onClick={() => onView(user)}>
          <span
            className={styles.avatar}
            style={{ backgroundColor: avatarColor }}
            aria-hidden="true"
          >
            {initials}
          </span>
          <span className={styles.nameText}>
            <span className={styles.fullName}>{user.name || 'Unknown User'}</span>
            <span className={styles.userId}>#{user.id}</span>
          </span>
        </button>
      </td>

      {/* Email */}
      <td className={styles.emailCell}>
        <a href={`mailto:${user.email}`} className={styles.email}>{user.email}</a>
      </td>

      {/* Phone */}
      <td className={styles.phoneCell}>{user.phone}</td>

      {/* Role */}
      <td><RoleBadge role={user.role} /></td>

      {/* Profile */}
      <td className={styles.profileCell}>
        {user.profileType ? (
           <span className={styles.profilePill}>{user.profileType}</span>
        ) : (
           <span className={styles.profileEmpty}>—</span>
        )}
      </td>

      {/* Status */}
      <td><StatusBadge status={user.status} /></td>

      {/* Verified */}
      <td>
        <span className={`${styles.verifiedPill} ${user.verified ? styles.yes : styles.no}`}>
          {user.verified ? (
            <>
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Verified
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              Pending
            </>
          )}
        </span>
      </td>

      {/* Last Login */}
      <td className={styles.dateCell}>{user.lastLogin || '—'}</td>

      {/* Date Joined */}
      <td className={styles.dateCell}>
        {new Date(user.joinedDate).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}
      </td>

      {/* Actions Dropdown */}
      <td className={styles.actionsCell}>
        <div className={styles.dropdownWrapper} ref={dropdownRef}>
          <button
            className={`${styles.actionBtn} ${showDropdown ? styles.actionActive : ''}`}
            onClick={() => setShowDropdown(prev => !prev)}
            title="User actions"
            aria-haspopup="true"
            aria-expanded={showDropdown}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="1"/>
              <circle cx="12" cy="5" r="1"/>
              <circle cx="12" cy="19" r="1"/>
            </svg>
          </button>

          {showDropdown && (
            <div className={styles.dropdownMenu} role="menu">
              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onView)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                View Profile
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onEdit)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit User
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onAssignRole)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                Assign Role
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onResetPassword)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                Reset Password
              </button>

              <button className={styles.dropdownItem} role="menuitem" onClick={() => handleAction(onDeactivate)}>
                {isSuspended ? (
                  <>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    Reactivate
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="15" y1="9" x2="9" y2="15"/>
                      <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    Suspend
                  </>
                )}
              </button>

              <div className={styles.divider} />

              <button className={`${styles.dropdownItem} ${styles.danger}`} role="menuitem" onClick={() => handleAction(onDelete)}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6M14 11v6"/>
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
                Delete User
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default UserRow;
