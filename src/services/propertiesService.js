import apiClient from './apiClient.js';

export const propertiesService = {
  /** Create a new property */
  create: async (payload) => {
    return apiClient.post('/api/v1/properties', { body: payload });
  },

  /** Get property by ID */
  getById: async (id) => {
    return apiClient.get(`/api/v1/properties/${id}`);
  },

  /** Get all properties for the current user */
  getMyProperties: async (params) => {
    return apiClient.get('/api/v1/properties/my', { params });
  },

  /** Search properties (admin/officer) */
  search: async (params) => {
    return apiClient.get('/api/v1/properties/search', { params });
  },

  /** Update property details */
  update: async (id, payload) => {
    return apiClient.put(`/api/v1/properties/${id}`, { body: payload });
  },

  /** Submit property for verification */
  submit: async (id) => {
    return apiClient.post(`/api/v1/properties/${id}/submit`);
  },

  /** Upload an ownership document (multipart/form-data) */
  uploadDocument: async (id, formData) => {
    const documentType = formData.get('documentType') || 'unknown';
    const documentName = formData.get('documentName') || 'document';
    
    return apiClient.post(`/api/v1/properties/${id}/documents`, { 
      body: formData,
      params: { documentType, documentName },
      headers: { 'Content-Type': 'multipart/form-data' } 
    });
  },

  /** Delete a property document */
  deleteDocument: async (id, documentId) => {
    return apiClient.delete(`/api/v1/properties/${id}/documents/${documentId}`);
  },

  /** Soft-delete a property */
  delete: async (id) => {
    return apiClient.delete(`/api/v1/properties/${id}`);
  },

  // ── Backward Compatibility Wrappers ──
  list: async (params) => {
    // If buyer/seller, they probably wanted their own properties, but mockDb returned all.
    // We'll use search as the generic list endpoint.
    return apiClient.get('/api/v1/properties/search', { params });
  },
  getDocuments: async (id) => {
    // Backend doesn't support fetching documents separately yet.
    return { success: true, data: [] };
  },
  getTrustScore: async (id) => {
    return apiClient.get(`/api/v1/trust-scores/property/${id}`);
  }
};

export default propertiesService;
