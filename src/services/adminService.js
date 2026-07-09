import apiClient from './apiClient.js';

export const adminService = {
  /** Fetch global platform configurations */
  getSettings: async () => {
    return apiClient.get('/admin/settings');
  },

  /** Update system settings and fees schedules */
  updateSettings: async (payload) => {
    return apiClient.put('/admin/settings', { body: payload });
  },

  /** Fetch global security and user modification log logs */
  getAuditLogs: async (params) => {
    return apiClient.get('/admin/audit-logs', { params });
  },

  /** Fetch pre-compiled statistics for rendering charts and dashboards */
  getDashboardStats: async () => {
    return apiClient.get('/admin/dashboard-stats');
  },
};

export default adminService;
export { mockDb } from './mockDb.js';
