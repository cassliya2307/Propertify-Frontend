import apiClient from './apiClient.js';

export const usersService = {
  /** Get a paginated list of users with optional filtering */
  list: async (params) => {
    return apiClient.get('/api/v1/users', { params });
  },

  /** Alias for list */
  getUsers: async (params) => {
    return apiClient.get('/api/v1/users', { params });
  },

  /** Get user details by ID */
  getById: async (id) => {
    return apiClient.get(`/api/v1/users/${id}`);
  },

  /** Create a new user (admin function) */
  create: async (payload) => {
    // Split name into first and last name for backend DTO
    const nameParts = (payload.name || '').trim().split(' ');
    const firstName = nameParts[0] || 'Unknown';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User';

    const backendPayload = {
      firstName,
      lastName,
      email: payload.email,
      phoneNumber: payload.phone,
      password: payload.password,
      role: payload.role ? payload.role.toUpperCase() : 'PROPERTY_OWNER'
    };
    return apiClient.post('/api/v1/users', { body: backendPayload });
  },

  /** Update user profile information */
  update: async (id, payload) => {
    if (id === 'me') {
      return apiClient.put(`/api/v1/users/me/profile`, { body: payload });
    }
    return apiClient.put(`/api/v1/users/${id}`, { body: payload });
  },

  /** Update user status (active | inactive | suspended) */
  updateStatus: async (id, status) => {
    if (status === 'suspended') {
      return apiClient.post(`/api/v1/users/${id}/suspend`, { params: { reason: 'Status updated to suspended' } });
    }
    if (status === 'active') {
      return apiClient.post(`/api/v1/users/${id}/reactivate`);
    }
    return apiClient.patch(`/api/v1/users/${id}/status`, { body: { status } });
  },

  /** Assign user role */
  assignRole: async (id, role) => {
    return apiClient.post(`/api/v1/users/${id}/roles/${role}`);
  },

  /** Remove user role */
  removeRole: async (id, role) => {
    return apiClient.delete(`/api/v1/users/${id}/roles/${role}`);
  },

  /** Delete user account */
  delete: async (id) => {
    return apiClient.delete(`/api/v1/users/${id}`);
  },

  /** Send password reset email instructions */
  resetPassword: async (id) => {
    return apiClient.post(`/api/v1/users/${id}/reset-password`);
  },

  /** Fetch user activities log */
  getActivity: async (id) => {
    return apiClient.get(`/api/v1/users/${id}/activity`);
  },

  /** Fetch notifications */
  getNotifications: async () => {
    return apiClient.get('/api/v1/notifications');
  },
};

export default usersService;
