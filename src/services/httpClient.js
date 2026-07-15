/**
 * Centralized HTTP client for PROPERTIFY.
 *
 * Handles:
 *  - Base URL + timeout
 *  - Authorization header injection
 *  - Automatic access-token refresh on 401
 *  - Global error normalisation
 *  - Request / response hooks
 *
 * Usage:
 *   import { get, post, put, del } from '@/services/httpClient';
 *   const data = await get('/users');
 */

import { API_BASE_URL, API_TIMEOUT, STORAGE_KEYS } from '../constants/index.js';

// ── Token helpers ─────────────────────────────────────────────────────────────
export const tokenStore = {
  getAccess:   () => localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  getRefresh:  () => localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
  setAccess:   (t) => localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, t),
  setRefresh:  (t) => localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, t),
  clearAll:    () => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  },
};

// ── Refresh lock (prevents parallel refresh storms) ──────────────────────────
let isRefreshing = false;
let refreshQueue = [];

function drainQueue(error, token) {
  refreshQueue.forEach(cb => cb(error, token));
  refreshQueue = [];
}

async function refreshAccessToken() {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    tokenStore.clearAll();
    throw new Error('Refresh failed');
  }

  const { accessToken, refreshToken: newRefresh } = await res.json();
  tokenStore.setAccess(accessToken);
  if (newRefresh) tokenStore.setRefresh(newRefresh);
  return accessToken;
}

// ── Core request ──────────────────────────────────────────────────────────────
async function request(method, path, { body, params, headers: extraHeaders, signal } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const isFormData = body instanceof FormData;
  const token = tokenStore.getAccess();
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };

  // If the user explicitly passed Content-Type: multipart/form-data, we must delete it
  // so the browser can automatically set it with the correct boundary.
  if (headers['Content-Type'] === 'multipart/form-data') {
    delete headers['Content-Type'];
  }

  const options = {
    method,
    headers,
    signal: signal || AbortSignal.timeout(API_TIMEOUT),
    ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
  };

  let res = await fetch(url.toString(), options);

  // ── Auto-refresh on 401 ───────────────────────────────────────────────────
  if (res.status === 401 && tokenStore.getRefresh()) {
    if (isRefreshing) {
      // Queue this request until the refresh resolves
      return new Promise((resolve, reject) => {
        refreshQueue.push(async (err, newToken) => {
          if (err) return reject(err);
          headers.Authorization = `Bearer ${newToken}`;
          resolve(request(method, path, { body, params, headers: { Authorization: `Bearer ${newToken}` }, signal }));
        });
      });
    }

    isRefreshing = true;
    try {
      const newToken = await refreshAccessToken();
      drainQueue(null, newToken);
      headers.Authorization = `Bearer ${newToken}`;
      options.headers = headers;
      res = await fetch(url.toString(), options);
    } catch (err) {
      drainQueue(err, null);
      tokenStore.clearAll();
      window.dispatchEvent(new CustomEvent('auth:logout'));
      throw err;
    } finally {
      isRefreshing = false;
    }
  }

  // ── Parse response ────────────────────────────────────────────────────────
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message = data?.message || data?.error || `HTTP ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// ── Public API ────────────────────────────────────────────────────────────────
export const get  = (path, opts)  => request('GET',    path, opts);
export const post = (path, opts)  => request('POST',   path, opts);
export const put  = (path, opts)  => request('PUT',    path, opts);
export const patch= (path, opts)  => request('PATCH',  path, opts);
export const del  = (path, opts)  => request('DELETE', path, opts);

const httpClient = { get, post, put, patch, del, tokenStore };
export default httpClient;
