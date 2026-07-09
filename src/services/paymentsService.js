import apiClient from './apiClient.js';

export const paymentsService = {
  /** Fetch paginated list of payment transactions with optional filters */
  list: async (params) => {
    return apiClient.get('/payments', { params });
  },

  /** Get detailed transaction record by ID */
  getById: async (id) => {
    return apiClient.get(`/payments/${id}`);
  },

  /** Process/initiate a new payment (e.g. escrow deposits, verification fee payment) */
  create: async (payload) => {
    return apiClient.post('/payments', { body: payload });
  },

  /** Update transaction status (e.g. refunds approval/rejection) */
  updateStatus: async (id, payload) => {
    return apiClient.patch(`/payments/${id}/status`, { body: payload });
  },

  /** Fetch list of escrow holdings accounts */
  listEscrows: async (params) => {
    return apiClient.get('/payments/escrow', { params });
  },

  /** Update release status or release conditions for an escrow vault */
  updateEscrowStatus: async (id, payload) => {
    return apiClient.patch(`/payments/escrow/${id}/status`, { body: payload });
  },
};

export default paymentsService;
