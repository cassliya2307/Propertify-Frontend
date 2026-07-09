import { get, post, patch } from '../../services/httpClient.js';

export const adminApi = {
  dashboard:      ()           => get('/admin/dashboard'),
  platformStats:  ()           => get('/admin/stats'),
  auditLogs:      (params)     => get('/admin/audit-logs', { params }),
  config:         ()           => get('/admin/config'),
  updateConfig:   (payload)    => patch('/admin/config', { body: payload }),
  announcements:  (params)     => get('/admin/announcements', { params }),
  postAnnouncement: (payload)  => post('/admin/announcements', { body: payload }),
  systemHealth:   ()           => get('/admin/health'),
};
