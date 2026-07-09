import apiClient from './apiClient.js';

export const insuranceService = {
  /** Fetch a list of insurance policies filtered by user, property, or status */
  list: async (params) => {
    return apiClient.get('/insurance', { params });
  },

  /** Get single policy details by ID */
  getById: async (id) => {
    return apiClient.get(`/insurance/${id}`);
  },

  /** Bind/create a new insurance policy */
  create: async (payload) => {
    return apiClient.post('/insurance', { body: payload });
  },

  /** Renew policy coverage */
  renew: async (id, payload) => {
    return apiClient.patch(`/insurance/${id}/renew`, { body: payload });
  },

  /** Update policy status */
  updateStatus: async (id, payload) => {
    return apiClient.patch(`/insurance/${id}/status`, { body: payload });
  },
};

export default insuranceService;
