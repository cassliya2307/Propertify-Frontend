import apiClient from './apiClient.js';

export const trustScoreService = {
  /** Calculate trust score for a property */
  calculate: async (payload) => {
    return apiClient.post('/api/v1/trust-scores/calculate', { body: payload });
  },

  /** Get trust score by property ID */
  getByPropertyId: async (propertyId) => {
    return apiClient.get(`/api/v1/trust-scores/property/${propertyId}`);
  },

  /** Get trust score by verification ID */
  getByVerificationId: async (verificationId) => {
    return apiClient.get(`/api/v1/trust-scores/verification/${verificationId}`);
  },

  // ── Backward Compatibility Wrappers ──
  list: async (params) => {
    // Backend doesn't support list yet.
    return { success: true, data: [], pagination: { total: 0 } };
  },
  getById: async (id) => {
    return apiClient.get(`/api/v1/trust-scores/property/${id}`);
  },
  recalculate: async (id) => {
    return apiClient.post('/api/v1/trust-scores/calculate', { body: { propertyId: id } });
  }
};

export default trustScoreService;
