import apiClient from './apiClient.js';

export const reportsService = {
  /** Fetch a list of audit, valuation, and verification reports */
  list: async (params) => {
    return apiClient.get('/reports', { params });
  },

  /** Get details of a single report */
  getById: async (id) => {
    return apiClient.get(`/reports/${id}`);
  },

  /** Request generation of a new pdf report */
  generate: async (payload) => {
    return apiClient.post('/reports', { body: payload });
  },
};

export default reportsService;
