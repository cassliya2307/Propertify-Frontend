import apiClient from './apiClient.js';

export const usersService = {
  /** Get a paginated list of users with optional filtering */
  list: async (params) => {
    return apiClient.get('/users', { params });
  },

  /** Alias for list */
  getUsers: async (params) => {
    return apiClient.get('/users', { params });
  },

  /** Get user details by ID */
  getById: async (id) => {
    return apiClient.get(`/users/${id}`);
  },

  /** Create a new user (admin function) */
  create: async (payload) => {
    return apiClient.post('/users', { body: payload });
  },

  /** Update user profile information */
  update: async (id, payload) => {
    return apiClient.put(`/users/${id}`, { body: payload });
  },

  /** Update user status (active | inactive | suspended) */
  updateStatus: async (id, status) => {
    return apiClient.patch(`/users/${id}/status`, { body: { status } });
  },

  /** Update user role */
  updateRole: async (id, role) => {
    return apiClient.patch(`/users/${id}/role`, { body: { role } });
  },

  /** Delete user account */
  delete: async (id) => {
    return apiClient.delete(`/users/${id}`);
  },

  /** Send password reset email instructions */
  resetPassword: async (id) => {
    return apiClient.post(`/users/${id}/reset-password`);
  },

  /** Fetch user activities log */
  getActivity: async (id) => {
    return apiClient.get(`/users/${id}/activity`);
  },

  /** Fetch notifications */
  getNotifications: async () => {
    return apiClient.get('/notifications');
  },
};

export default usersService;
