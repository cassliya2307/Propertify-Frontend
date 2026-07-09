import apiClient from './apiClient.js';
import { tokenStore } from './httpClient.js';

export const authService = {
  /** Login user and save tokens */
  login: async (email, password) => {
    const res = await apiClient.post('/auth/login', { body: { email, password } });
    if (res.success && res.data) {
      if (res.data.accessToken) tokenStore.setAccess(res.data.accessToken);
      if (res.data.refreshToken) tokenStore.setRefresh(res.data.refreshToken);
    }
    return res;
  },

  /** Register a new user */
  register: async (payload) => {
    return apiClient.post('/auth/register', { body: payload });
  },

  /** Logout current user and clear local tokens */
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Best-effort logout on API
    } finally {
      tokenStore.clearAll();
    }
    return { success: true };
  },

  /** Verify email with verification code */
  verifyEmail: async (code) => {
    return apiClient.post('/auth/verify-email', { body: { code } });
  },

  /** Fetch current session user info */
  getMe: async () => {
    return apiClient.get('/auth/me');
  },
};

export default authService;
