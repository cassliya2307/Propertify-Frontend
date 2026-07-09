/**
 * Claims API service
 * Mirrors: /claims, /claims/:id, /claims/:id/approve, /claims/:id/reject, etc.
 *
 * Note: Insurance-level claims also live in insuranceApi.
 * This module handles the standalone /claims resource (e.g. dispute claims).
 */
import { get, post, put, patch, del } from '../../services/httpClient.js';

export const claimsApi = {
  /** List all claims with optional filters */
  list: (params) => get('/claims', { params }),

  /** Get single claim by ID */
  getById: (id) => get(`/claims/${id}`),

  /** Submit a new claim */
  submit: (payload) => post('/claims', { body: payload }),

  /** Update an existing claim */
  update: (id, payload) => put(`/claims/${id}`, { body: payload }),

  /** Approve a claim */
  approve: (id, note) => patch(`/claims/${id}/approve`, { body: { note } }),

  /** Reject a claim */
  reject: (id, note) => patch(`/claims/${id}/reject`, { body: { note } }),

  /** Pay out an approved claim */
  payout: (id, payload) => patch(`/claims/${id}/payout`, { body: payload }),

  /** Delete / withdraw a claim */
  delete: (id) => del(`/claims/${id}`),

  /** Get claims submitted by the current authenticated user */
  myClaims: (params) => get('/claims/my', { params }),

  /** Aggregate claims statistics */
  stats: () => get('/claims/stats'),

  /** Timeline of events for a specific claim */
  timeline: (id) => get(`/claims/${id}/timeline`),

  /** Add a note / comment to a claim */
  addComment: (id, text) => post(`/claims/${id}/comments`, { body: { text } }),
};
