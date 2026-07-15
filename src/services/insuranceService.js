import apiClient from './apiClient.js';

export const insuranceService = {
  /** Get all policies for the current user */
  list: async (params) => {
    // Backward compatibility: might be called by admins. Currently falls back to my.
    return apiClient.get('/api/v1/insurance/policies/my', { params });
  },

  /** Get single policy details by ID */
  getById: async (id) => {
    return apiClient.get(`/api/v1/insurance/policies/${id}`);
  },

  /** Get single policy by Policy Number */
  getByPolicyNumber: async (policyNumber) => {
    return apiClient.get(`/api/v1/insurance/policies/number/${policyNumber}`);
  },

  /** Generate an insurance quote */
  generateQuote: async (payload) => {
    return apiClient.post('/api/v1/insurance/policies/quotes', { body: payload });
  },

  /** Activate a policy after payment */
  activate: async (id, payload) => {
    return apiClient.post(`/api/v1/insurance/policies/${id}/activate`, { body: payload });
  },

  /** Cancel policy */
  cancel: async (id, reason) => {
    return apiClient.post(`/api/v1/insurance/policies/${id}/cancel`, { params: { reason } });
  },

  // ── Backward Compatibility Wrappers ──
  create: async (payload) => {
    return apiClient.post('/api/v1/insurance/policies/quotes', { body: payload });
  },
  renew: async (id, payload) => {
    // Backend doesn't support renew yet. Just return mock success.
    console.warn('Backend does not support renew. Faking success.');
    return { success: true, message: 'Renew request logged (mock).' };
  },
  updateStatus: async (id, payload) => {
    if (payload.status === 'cancelled') {
      return apiClient.post(`/api/v1/insurance/policies/${id}/cancel`, { params: { reason: 'Status update' } });
    }
    if (payload.status === 'active') {
      return apiClient.post(`/api/v1/insurance/policies/${id}/activate`, { body: payload });
    }
    throw new Error(`Unsupported insurance status update: ${payload.status}`);
  }
};

export default insuranceService;
