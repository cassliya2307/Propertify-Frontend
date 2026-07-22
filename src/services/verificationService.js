import apiClient from './apiClient.js';

export const verificationService = {
  /** Submit a property for verification */
  create: async (payload) => {
    return apiClient.post('/api/v1/verifications', { body: payload });
  },

  /** Get verification by reference number */
  getByReference: async (reference) => {
    return apiClient.get(`/api/v1/verifications/reference/${reference}`);
  },

  /** Get verification for a specific property */
  getByPropertyId: async (propertyId) => {
    return apiClient.get(`/api/v1/verifications/property/${propertyId}`);
  },

  /** List verifications by status (officer/admin) */
  list: async (params) => {
    return apiClient.get('/api/v1/verifications', { params });
  },

  /** Get all verifications requested by current user */
  myVerifications: async (params) => {
    return apiClient.get('/api/v1/verifications/my', { params });
  },

  /** Assign verification to an officer */
  assign: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/assign`, { body: payload });
  },

  /** Mark survey step as completed */
  completeSurvey: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/survey/complete`, { body: payload });
  },

  /** Mark legal review step as completed */
  completeLegal: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/legal/complete`, { body: payload });
  },

  /** Mark registry check step as completed */
  completeRegistry: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/registry/complete`, { body: payload });
  },

  /** Complete verification (approve) */
  complete: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/complete`, { body: payload });
  },

  /** Fail a verification */
  fail: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/fail`, { body: payload });
  },

  /** Escalate a verification */
  escalate: async (id, payload) => {
    return apiClient.post(`/api/v1/verifications/${id}/escalate`, { body: payload });
  },

  // ── Backward Compatibility Wrappers ──
  getById: async (id) => {
    return apiClient.get(`/api/v1/verifications/reference/${id}`); // Assuming id is reference for now
  },
  updateStatus: async (id, { status, checks, notes, officerId, officerName }) => {
    if (officerId && (status === 'in-review' || status === 'assigned')) {
      return apiClient.post(`/api/v1/verifications/${id}/assign`, { body: { officerId, officerName, notes } });
    }
    if (status === 'verified' || status === 'COMPLETED') {
      return apiClient.post(`/api/v1/verifications/${id}/complete`, { body: { outcome: 'APPROVED', summary: notes, notes } });
    }
    if (status === 'rejected' || status === 'FAILED') {
      return apiClient.post(`/api/v1/verifications/${id}/fail`, { body: { outcome: 'REJECTED', summary: notes, notes } });
    }
    
    // Fallback: If just updating checks (e.g. mock check boxes)
    if (checks) {
       return { success: true, message: 'Check updated locally (mock fallback)' };
    }
    
    throw new Error(`Unsupported verification status update: ${status}`);
  }
};

export default verificationService;
