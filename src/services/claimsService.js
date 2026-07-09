import apiClient from './apiClient.js';

export const claimsService = {
  /** Fetch a list of submitted claims, optionally filtered by user or status */
  list: async (params) => {
    return apiClient.get('/claims', { params });
  },

  /** Get claim details by ID */
  getById: async (id) => {
    return apiClient.get(`/claims/${id}`);
  },

  /** Submit a new claim under an active insurance policy */
  create: async (payload) => {
    return apiClient.post('/claims', { body: payload });
  },

  /** Update claim status (under-review | approved | rejected | paid) with inspection comments */
  updateStatus: async (id, status, notes) => {
    return apiClient.patch(`/claims/${id}/status`, { body: { status, notes } });
  },
};

export default claimsService;
