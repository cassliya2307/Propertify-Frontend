import apiClient from './apiClient.js';

export const paymentsService = {
  /** Fetch paginated list of payment transactions with optional filters */
  list: async (params) => {
    return apiClient.get('/api/v1/payments/history', { params });
  },

  /** Get detailed transaction record by reference */
  getById: async (reference) => {
    return apiClient.get(`/api/v1/payments/${reference}`);
  },

  /** Process/initiate a new payment */
  create: async (payload) => {
    return apiClient.post('/api/v1/payments', { body: payload });
  },

  /** Refund payment */
  updateStatus: async (id, payload) => {
    if (payload && payload.status === 'refunded') {
      return apiClient.post(`/api/v1/payments/${id}/refund`);
    }
    // Fallback if needed
    return apiClient.patch(`/api/v1/payments/${id}/status`, { body: payload });
  },

  /** Simulate webhook */
  simulateWebhook: async (payload) => {
    return apiClient.post('/api/v1/payments/webhook', { body: payload });
  },

  // ── Backward Compatibility Wrappers ──
  listEscrows: async (params) => {
    // Escrow endpoint does not exist in backend contract. Fallback to empty.
    return { success: true, data: [], pagination: { total: 0 } };
  },

  updateEscrowStatus: async (id, payload) => {
    return { success: false, message: 'Escrow feature not supported by backend yet.' };
  },
};

export default paymentsService;
