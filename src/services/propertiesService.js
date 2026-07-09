import apiClient from './apiClient.js';

export const propertiesService = {
  /** List properties with search, type, and status filtering */
  list: async (params) => {
    return apiClient.get('/properties', { params });
  },

  /** Fetch single property details by ID */
  getById: async (id) => {
    return apiClient.get(`/properties/${id}`);
  },

  /** Create/list a new property */
  create: async (payload) => {
    return apiClient.post('/properties', { body: payload });
  },

  /** Update property details */
  update: async (id, payload) => {
    return apiClient.put(`/properties/${id}`, { body: payload });
  },

  /** Delete property */
  delete: async (id) => {
    return apiClient.delete(`/properties/${id}`);
  },

  /** Fetch documents uploaded for a specific property */
  getDocuments: async (id) => {
    return apiClient.get(`/properties/${id}/documents`);
  },

  /** Fetch property trust score metadata */
  getTrustScore: async (id) => {
    return apiClient.get(`/properties/${id}/trust-score`);
  },
};

export default propertiesService;
