import apiClient from './apiClient.js';

export const buyersService = {
  /** List buyer profiles with search filtering */
  list: async (params) => {
    return apiClient.get('/buyers', { params });
  },

  /** Get buyer details by ID or User ID */
  getById: async (id) => {
    return apiClient.get(`/buyers/${id}`);
  },

  /** Update buyer profile or preferences */
  update: async (id, payload) => {
    return apiClient.put(`/buyers/${id}`, { body: payload });
  },
};

export default buyersService;
