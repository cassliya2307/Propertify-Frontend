import apiClient from './apiClient.js';

export const adminService = {
  /** Fetch global platform configurations */
  getSettings: async () => {
    return apiClient.get('/api/v1/admin/configs');
  },

  /** Update system settings and fees schedules */
  updateSettings: async (payload) => {
    const promises = Object.entries(payload).map(([key, value]) => 
      apiClient.put(`/api/v1/admin/configs/${key}`, { body: { value: String(value) } })
    );
    await Promise.all(promises);
    return { success: true, message: 'System settings updated.' };
  },

  /** Fetch global security and user modification log logs */
  getAuditLogs: async (params) => {
    return apiClient.get('/api/v1/admin/audit-logs', { params });
  },

  /** Fetch pre-compiled statistics for rendering charts and dashboards */
  getDashboardStats: async () => {
    return apiClient.get('/api/v1/admin/dashboard/stats');
  },
};

export default adminService;
export { mockDb } from './mockDb.js';
