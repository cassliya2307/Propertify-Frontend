import { useState, useMemo, useCallback, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard.jsx';
import SearchToolbar from '../components/SearchToolbar.jsx';
import UserTable from '../components/UserTable.jsx';
import UserModal from '../components/UserModal.jsx';
import DeleteModal from '../components/DeleteModal.jsx';
import ProfileDrawer from '../components/ProfileDrawer.jsx';
import AssignRoleModal from '../components/AssignRoleModal.jsx';
import { usersService } from '../../services/index.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import styles from './UsersPage.module.css';

// For style compatibility
const pageStyles = styles || {};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  return (
    <div className={`${pageStyles.toast} ${pageStyles[`toast_${type}`]}`}>
      {type === 'success' && (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      )}
      <span>{message}</span>
      <button className={pageStyles.toastClose} onClick={onClose}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}

// ─── KPI icons ─────────────────────────────────────────────────────────────────
const ICONS = {
  users: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  active: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  pending: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  suspended: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="15" y1="9" x2="9" y2="15"/>
      <line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  ),
};

const DEFAULT_FILTERS = { search: '', role: '', status: '', verified: '', dateRange: '' };

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [allUsersForStats, setAllUsersForStats] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [isLoading, setIsLoading] = useState(true);

  // Modal / drawer states
  const [modal, setModal] = useState(null); // null | { type: 'create' | 'edit', user? }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [drawerUser, setDrawerUser] = useState(null);
  const [assignRoleTarget, setAssignRoleTarget] = useState(null);

  // Toast state
  const [toast, setToast] = useState(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Fetch KPI stats (overall totals)
  const fetchStats = useCallback(async () => {
    try {
      const res = await usersService.getUsers({ limit: 1000 });
      if (res.success && res.data) {
        const content = res.data.content || res.data;
        setAllUsersForStats(Array.isArray(content) ? content : []);
      }
    } catch (err) {
      console.error('Error fetching global users stats:', err);
    }
  }, []);

  // Fetch paginated & filtered user list
  const fetchUserData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await usersService.getUsers({
        search: debouncedSearch,
        role: filters.role,
        status: filters.status,
        verified: filters.verified,
        dateRange: filters.dateRange,
        limit: 1000, // Load results matching filters
      });
      if (res.success && res.data) {
        const content = res.data.content || res.data;
        setUsers(Array.isArray(content) ? content : []);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load users list.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, filters.role, filters.status, filters.verified, filters.dateRange, showToast]);

  // Load datasets
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Compute live KPIs from overall database
  const stats = useMemo(() => ({
    total: allUsersForStats.length,
    active: allUsersForStats.filter(u => u.status === 'active').length,
    pending: allUsersForStats.filter(u => !u.verified).length,
    suspended: allUsersForStats.filter(u => u.status === 'suspended').length,
  }), [allUsersForStats]);

  // Filter change handlers
  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleResetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const handleRefresh = useCallback(() => {
    fetchUserData();
    fetchStats();
    showToast('User list refreshed successfully.');
  }, [fetchUserData, fetchStats, showToast]);

  // Write operations handlers
  const handleSaveUser = useCallback(async (userData) => {
    try {
      if (modal?.type === 'edit') {
        await usersService.update(userData.id, userData);
        showToast(`${userData.name} updated successfully.`);
      } else {
        await usersService.create(userData);
        showToast(`${userData.name} created successfully.`);
      }
      setModal(null);
      fetchUserData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to save user.', 'error');
    }
  }, [modal, fetchUserData, fetchStats, showToast]);

  const handleDeleteConfirm = useCallback(async (user) => {
    try {
      await usersService.delete(user.id);
      showToast(`${user.name} has been deleted.`);
      setDeleteTarget(null);
      setDrawerUser(null);
      fetchUserData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to delete user.', 'error');
    }
  }, [fetchUserData, fetchStats, showToast]);

  const handleToggleStatus = useCallback(async (user) => {
    const isSuspended = user.status === 'suspended';
    const newStatus = isSuspended ? 'active' : 'suspended';
    try {
      await usersService.updateStatus(user.id, newStatus);
      showToast(`${user.name} has been ${isSuspended ? 'reactivated' : 'suspended'}.`);
      fetchUserData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to update user status.', 'error');
    }
  }, [fetchUserData, fetchStats, showToast]);

  const handleResetPassword = useCallback(async (user) => {
    try {
      const res = await usersService.resetPassword(user.id);
      showToast(res.message || `Password reset instructions sent to ${user.email}.`);
    } catch (err) {
      showToast(err.message || 'Failed to send password reset.', 'error');
    }
  }, [showToast]);

  const handleAssignRole = useCallback(async (userId, newRole) => {
    try {
      await usersService.assignRole(userId, newRole);
      showToast('User role assigned successfully.');
      setAssignRoleTarget(null);
      fetchUserData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to assign role.', 'error');
    }
  }, [fetchUserData, fetchStats, showToast]);

  const handleRemoveRole = useCallback(async (userId, roleToRemove) => {
    try {
      await usersService.removeRole(userId, roleToRemove);
      showToast('User role removed successfully.');
      setAssignRoleTarget(null);
      fetchUserData();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to remove role.', 'error');
    }
  }, [fetchUserData, fetchStats, showToast]);

  const handleViewProfile = useCallback(async (user) => {
    try {
      const res = await usersService.getById(user.id);
      if (res.success) {
        setDrawerUser(res.data);
      }
    } catch (err) {
      showToast('Failed to load profile details.', 'error');
    }
  }, [showToast]);

  // CSV Export utility
  const handleExportCSV = useCallback(() => {
    if (users.length === 0) {
      showToast('No user records available to export.', 'error');
      return;
    }
    const headers = ['User ID', 'Full Name', 'Email', 'Phone', 'Role', 'Status', 'Verified', 'Date Joined', 'Last Login'];
    const rows = users.map(u => [
      u.id,
      u.name,
      u.email,
      u.phone,
      u.role,
      u.status,
      u.verified ? 'Verified' : 'Pending',
      u.joinedDate,
      u.lastLogin || '—'
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `propertify_users_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export downloaded successfully.');
  }, [users, showToast]);

  return (
    <div className={pageStyles.page}>
      {/* Page Header */}
      <div className={pageStyles.pageHeader}>
        <div>
          <h1 className={pageStyles.pageTitle}>User Management</h1>
          <p className={pageStyles.pageSubtitle}>
            Manage platform administrators, verification officers, buyers, sellers, and customers.
          </p>
        </div>
        <div className={pageStyles.headerActions}>
          <button className={pageStyles.refreshBtn} onClick={handleRefresh} title="Refresh lists">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Refresh
          </button>
          <button className={pageStyles.exportBtn} onClick={handleExportCSV}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export CSV
          </button>
          <button className={pageStyles.addBtn} onClick={() => setModal({ type: 'create' })}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Add User
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={pageStyles.kpiGrid}>
        <DashboardCard
          title="Total Users" value={stats.total.toLocaleString()}
          color="blue" icon={ICONS.users}
        />
        <DashboardCard
          title="Active Users" value={stats.active.toLocaleString()}
          color="green" icon={ICONS.active}
        />
        <DashboardCard
          title="Pending Verification" value={stats.pending.toLocaleString()}
          color="orange" icon={ICONS.pending}
        />
        <DashboardCard
          title="Suspended Users" value={stats.suspended.toLocaleString()}
          color="purple" icon={ICONS.suspended}
        />
      </div>

      {/* Table Card */}
      <div className={pageStyles.tableCard}>
        <div className={pageStyles.tableCardHeader}>
          <SearchToolbar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            totalResults={stats.total}
            filteredCount={users.length}
          />
        </div>

        {isLoading ? (
          <div className={pageStyles.loaderContainer}>
            <div className={pageStyles.spinner} />
            <p className={pageStyles.pageSubtitle}>Loading users list...</p>
          </div>
        ) : (
          <UserTable
            users={users}
            onView={handleViewProfile}
            onEdit={(user) => setModal({ type: 'edit', user })}
            onDelete={setDeleteTarget}
            onDeactivate={handleToggleStatus}
            onResetPassword={handleResetPassword}
            onAssignRole={setAssignRoleTarget}
          />
        )}
      </div>

      {/* Create/Edit Modal */}
      {modal && (
        <UserModal
          mode={modal.type}
          user={modal.user}
          onClose={() => setModal(null)}
          onSave={handleSaveUser}
        />
      )}

      {/* Assign Role Modal */}
      {assignRoleTarget && (
        <AssignRoleModal
          user={assignRoleTarget}
          onClose={() => setAssignRoleTarget(null)}
          onSave={handleAssignRole}
          onRemove={handleRemoveRole}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteModal
          user={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* Profile sliding drawer */}
      {drawerUser && (
        <ProfileDrawer
          user={drawerUser}
          onClose={() => setDrawerUser(null)}
          onEdit={(user) => {
            setDrawerUser(null);
            setModal({ type: 'edit', user });
          }}
          onDelete={(user) => {
            setDrawerUser(null);
            setDeleteTarget(user);
          }}
        />
      )}

      {/* In-app Toast message */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default UsersPage;
