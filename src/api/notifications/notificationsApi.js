/**
 * Notifications API service
 * Mirrors: /notifications, /notifications/:id, /notifications/read-all, etc.
 */
import { get, post, patch, del } from '../../services/httpClient.js';

export const notificationsApi = {
  /** List notifications for the current user */
  list: (params) => get('/notifications', { params }),

  /** Get a single notification */
  getById: (id) => get(`/notifications/${id}`),

  /** Mark a single notification as read */
  markRead: (id) => patch(`/notifications/${id}/read`, {}),

  /** Mark ALL notifications as read */
  markAllRead: () => patch('/notifications/read-all', {}),

  /** Delete a single notification */
  delete: (id) => del(`/notifications/${id}`),

  /** Delete all notifications for the current user */
  deleteAll: () => del('/notifications'),

  /** Get unread count (used for badge in top bar) */
  unreadCount: () => get('/notifications/unread-count'),

  /** Admin: broadcast a notification to a role or all users */
  broadcast: (payload) => post('/notifications/broadcast', { body: payload }),

  /** Get notification preferences for the current user */
  preferences: () => get('/notifications/preferences'),

  /** Update notification preferences */
  updatePreferences: (payload) => patch('/notifications/preferences', { body: payload }),
};
