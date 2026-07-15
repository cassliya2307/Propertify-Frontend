import apiClient from './apiClient.js';

export const notificationsService = {
  /** Fetch list of notifications */
  list: async (params) => {
    return apiClient.get('/api/v1/notifications', { params });
  },

  /** Mark notification as read */
  markRead: async (id) => {
    return apiClient.patch(`/api/v1/notifications/${id}/read`);
  },

  /** Mark all notifications as read */
  markAllRead: async () => {
    return apiClient.post('/api/v1/notifications/mark-all-read');
  }
};

export default notificationsService;
