import apiClient from './apiClient.js';

export const claimsService = {
  /** Get all claims for the current user */
  list: async (params) => {
    // Backward compatibility: might be called by admins to see all, but backend only has 'my' right now.
    // If we need all claims, the backend should be updated. For now, fallback to my claims.
    return apiClient.get('/api/v1/insurance/claims/my', { params });
  },

  /** Get claim details by ID */
  getById: async (id) => {
    return apiClient.get(`/api/v1/insurance/claims/${id}`);
  },

  /** Submit a new claim under an active insurance policy */
  create: async (payload) => {
    return apiClient.post('/api/v1/insurance/claims', { body: payload });
  },

  /** Start claim review */
  startReview: async (id, reviewerId) => {
    return apiClient.post(`/api/v1/insurance/claims/${id}/review`, { params: { reviewerId } });
  },

  /** Approve a claim */
  approve: async (id, payload) => {
    return apiClient.post(`/api/v1/insurance/claims/${id}/approve`, { body: payload });
  },

  /** Reject a claim */
  reject: async (id, payload) => {
    return apiClient.post(`/api/v1/insurance/claims/${id}/reject`, { body: payload });
  },

  /** Settle an approved claim */
  settle: async (id, payload) => {
    return apiClient.post(`/api/v1/insurance/claims/${id}/settle`, { body: payload });
  },

  /** Backward compatibility: map old updateStatus to new endpoints */
  updateStatus: async (id, status, notes) => {
    if (status === 'under-review') {
      return apiClient.post(`/api/v1/insurance/claims/${id}/review`, { params: { reviewerId: 'SYSTEM' } });
    }
    if (status === 'approved') {
      return apiClient.post(`/api/v1/insurance/claims/${id}/approve`, { body: { decisionNotes: notes } });
    }
    if (status === 'rejected') {
      return apiClient.post(`/api/v1/insurance/claims/${id}/reject`, { body: { reason: notes } });
    }
    if (status === 'paid') {
      return apiClient.post(`/api/v1/insurance/claims/${id}/settle`, { body: { paymentReference: notes } });
    }
    throw new Error(`Unsupported status update: ${status}`);
  }
};

export default claimsService;
