import apiClient from './apiClient.js';

export const documentsService = {
  /** Get a list of uploaded documents */
  list: async (params = {}) => {
    if (params.propertyId) {
      return apiClient.get(`/api/v1/documents/property/${params.propertyId}`);
    }
    if (params.sellerId) {
      return apiClient.get(`/api/v1/documents/seller/${params.sellerId}`);
    }
    if (params.verificationRequestId || params.verificationId) {
      return apiClient.get(`/api/v1/documents/verification/${params.verificationRequestId || params.verificationId}`);
    }
    // Fallback if needed, though not in API contract
    return apiClient.get('/api/v1/documents', { params });
  },

  /** Get details of a single document */
  getById: async (id) => {
    return apiClient.get(`/api/v1/documents/${id}`);
  },

  /** Upload/register a new document */
  upload: async (payload) => {
    if (payload instanceof FormData && payload.get('propertyId')) {
      const propId = payload.get('propertyId');
      return apiClient.post(`/api/v1/properties/${propId}/documents`, { 
        body: payload,
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return apiClient.post('/api/v1/documents', { body: payload });
  },

  /** Delete document */
  delete: async (id, propertyId = null) => {
    if (propertyId) {
      return apiClient.delete(`/api/v1/properties/${propertyId}/documents/${id}`);
    }
    return apiClient.delete(`/api/v1/documents/${id}`); // Fallback
  },

  /** Update document status, notes, or assignment (review action) */
  updateStatus: async (id, payload) => {
    if (payload && payload.status === 'VERIFIED') {
      return apiClient.post(`/api/v1/documents/${id}/verify`);
    }
    if (payload && payload.status === 'REJECTED') {
      return apiClient.post(`/api/v1/documents/${id}/reject`, { body: payload }); // assuming reject might exist, otherwise fallback
    }
    // Fallback or generic status update if supported
    return apiClient.patch(`/api/v1/documents/${id}/status`, { body: payload });
  },
};

export default documentsService;
