import apiClient from './apiClient.js';

export const sellersService = {
  /** List seller profiles with search filtering */
  list: async (params) => {
    return apiClient.get('/sellers', { params });
  },

  /** Get seller details by ID or User ID */
  getById: async (id) => {
    return apiClient.get(`/sellers/${id}`);
  },

  /** Update seller profile info */
  update: async (id, payload) => {
    return apiClient.put(`/sellers/${id}`, { body: payload });
  },
};

export default sellersService;
