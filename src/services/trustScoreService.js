import apiClient from './apiClient.js';

export const trustScoreService = {
  /** Fetch a list of all trust scores, optionally filtered by score or risk level */
  list: async (params) => {
    return apiClient.get('/trust-scores', { params });
  },

  /** Fetch the trust score risk rating and detailed factor checklist for a property */
  getById: async (propertyId) => {
    return apiClient.get(`/trust-scores/${propertyId}`);
  },

  /** Recalculate trust score factors (Admin/System action) */
  recalculate: async (propertyId) => {
    return apiClient.post(`/trust-scores/${propertyId}/recalculate`);
  },
};

export default trustScoreService;
