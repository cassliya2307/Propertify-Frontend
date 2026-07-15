import apiClient from './apiClient.js';
import { tokenStore } from './apiClient.js';

export const authService = {
  /** Login user and save tokens */
  login: async (email, password) => {
    const res = await apiClient.post('/api/v1/auth/login', { body: { email, password } });
    if (res.success && res.data) {
      if (res.data.accessToken) tokenStore.setAccess(res.data.accessToken);
      if (res.data.refreshToken) tokenStore.setRefresh(res.data.refreshToken);
    }
    return res;
  },

  /** Register a new user */
  register: async (payload) => {
    return apiClient.post('/api/v1/auth/register', { body: payload });
  },

  /** Logout current user and clear local tokens */
  logout: async () => {
    try {
      await apiClient.post('/api/v1/auth/logout');
    } catch {
      // Best-effort logout on API
    } finally {
      tokenStore.clearAll();
    }
    return { success: true };
  },

  /** Verify email with verification code */
  verifyEmail: async (code) => {
    return apiClient.get('/api/v1/auth/verify-email', { params: { token: code } });
  },

  /** Fetch current session user info */
  getMe: async () => {
    return apiClient.get('/api/v1/users/me');
  },

  createBuyerProfile: async (payload = {}) => {
    return apiClient.post('/api/v1/buyers', { body: payload });
  },

  createSellerProfile: async (payload = {}) => {
    return apiClient.post('/api/v1/sellers', { body: payload });
  },
};

export default authService;
