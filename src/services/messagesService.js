import apiClient from './apiClient.js';

export const messagesService = {
  /** Fetch messaging threads */
  list: async (params) => {
    return apiClient.get('/api/v1/messages', { params });
  },

  /** Send message to a thread */
  send: async (payload) => {
    return apiClient.post('/api/v1/messages', { body: payload });
  }
};

export default messagesService;
