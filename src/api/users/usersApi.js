/**
 * Users API service
 * Mirrors: /users, /users/:id, /users/:id/role, /users/:id/status
 */
import { get, post, put, patch, del } from '../../services/httpClient.js';

export const usersApi = {
  /** List users with optional filters */
  list: (params) => get('/users', { params }),

  /** Get single user */
  getById: (id) => get(`/users/${id}`),

  /** Create user (admin) */
  create: (payload) => post('/users', { body: payload }),

  /** Update user details */
  update: (id, payload) => put(`/users/${id}`, { body: payload }),

  /** Update user status: active | inactive | suspended */
  updateStatus: (id, status) => patch(`/users/${id}/status`, { body: { status } }),

  /** Update user role */
  updateRole: (id, role) => patch(`/users/${id}/role`, { body: { role } }),

  /** Delete user */
  delete: (id) => del(`/users/${id}`),

  /** Send password reset email */
  resetPassword: (id) => post(`/users/${id}/reset-password`, {}),

  /** Get user activity log */
  activity: (id, params) => get(`/users/${id}/activity`, { params }),
};
