import apiClient from './apiClient.js';

export const verificationService = {
  /** List verification requests with status, search, and officer filters */
  list: async (params) => {
    return apiClient.get('/verifications', { params });
  },

  /** Get verification request details by ID */
  getById: async (id) => {
    return apiClient.get(`/verifications/${id}`);
  },

  /** Submit a new verification request for a property */
  create: async (payload) => {
    return apiClient.post('/verifications', { body: payload });
  },

  /** Update verification status, specific check states, or notes (officer action) */
  updateStatus: async (id, { status, checks, notes, officerId, officerName }) => {
    return apiClient.patch(`/verifications/${id}/status`, {
      body: { status, checks, notes, officerId, officerName }
    });
  },
};

export default verificationService;
