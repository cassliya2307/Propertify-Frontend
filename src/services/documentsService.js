import apiClient from './apiClient.js';

export const documentsService = {
  /** Get a list of uploaded documents with propertyId filter */
  list: async (params) => {
    return apiClient.get('/documents', { params });
  },

  /** Get details of a single document */
  getById: async (id) => {
    return apiClient.get(`/documents/${id}`);
  },

  /** Upload/register a new document */
  upload: async (payload) => {
    return apiClient.post('/documents', { body: payload });
  },

  /** Delete document */
  delete: async (id) => {
    return apiClient.delete(`/documents/${id}`);
  },

  /** Update document status, notes, or assignment (review action) */
  updateStatus: async (id, payload) => {
    return apiClient.patch(`/documents/${id}/status`, { body: payload });
  },
};

export default documentsService;
