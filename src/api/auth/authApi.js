/**
 * Auth API service
 * Mirrors: POST /auth/login, /auth/register, /auth/logout,
 *          /auth/refresh, /auth/verify-email, /auth/forgot-password,
 *          /auth/reset-password, GET /auth/me
 */
import { post, get } from '../../services/httpClient.js';
import { tokenStore } from '../../services/httpClient.js';
import { STORAGE_KEYS } from '../../constants/index.js';

export const authApi = {
  /** Login — stores tokens, returns user profile */
  login: async (email, password) => {
    const data = await post('/auth/login', { body: { email, password } });
    if (data.accessToken)  tokenStore.setAccess(data.accessToken);
    if (data.refreshToken) tokenStore.setRefresh(data.refreshToken);
    return data.user ?? data;
  },

  /** Register new account */
  register: (payload) => post('/auth/register', { body: payload }),

  /** Logout — clears tokens server-side */
  logout: async () => {
    try { await post('/auth/logout', {}); } catch { /* best-effort */ }
    tokenStore.clearAll();
  },

  /** Refresh access token */
  refresh: (refreshToken) => post('/auth/refresh', { body: { refreshToken } }),

  /** Verify email with 6-digit OTP */
  verifyEmail: (code) => post('/auth/verify-email', { body: { code } }),

  /** Request password-reset email */
  forgotPassword: (email) => post('/auth/forgot-password', { body: { email } }),

  /** Confirm password reset with token */
  resetPassword: (token, newPassword) =>
    post('/auth/reset-password', { body: { token, newPassword } }),

  /** Get current authenticated user */
  me: () => get('/auth/me'),
};
