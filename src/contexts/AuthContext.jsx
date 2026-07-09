/**
 * AuthContext — JWT-ready authentication state management.
 *
 * In mock mode (no backend): uses MOCK_USERS lookup.
 * In production mode:        swaps to authApi calls — only this file changes.
 *
 * Provides: user, isLoading, isAuthenticated, role helpers,
 *           login, register, logout, verifyEmail, refreshUser
 */
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { STORAGE_KEYS, ROLE_HOME, ROLES } from '../constants/index.js';
import { tokenStore } from '../services/httpClient.js';
import { authService } from '../services/index.js';
import { mockDb } from '../services/mockDb.js';

// ── Context ───────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── Provider ──────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(null);
  // isLoading = true until the stored session is hydrated — prevents
  // ProtectedRoute from redirecting before we've read localStorage.
  const [isLoading, setIsLoading] = useState(true);

  const persistUser = useCallback((userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(userData));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
  }, []);

  // Hydrate on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
      if (stored) setUser(JSON.parse(stored));
    } catch {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Listen for token-expiry events fired by httpClient
  useEffect(() => {
    const handler = () => persistUser(null);
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, [persistUser]);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      const res = await authService.login(email, password);
      if (res.success && res.data) {
        const u = res.data.user;
        const userObj = {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          verified: u.verified || false,
          avatar: u.avatar || null,
        };
        persistUser(userObj);
        return { success: true, redirectTo: ROLE_HOME[u.role] || '/dashboard' };
      }
      return { success: false, error: res.message || 'Invalid email or password.' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [persistUser]);

  const register = useCallback(async (userData) => {
    setIsLoading(true);
    try {
      const res = await authService.register({
        email:       userData.email,
        fullName:    userData.fullName,
        phone:       userData.phone,
        accountType: userData.accountType,
        password:    userData.password,
      });
      if (res.success && res.data) {
        const u = res.data.user;
        const userObj = {
          id: u.id,
          name: u.name || userData.fullName,
          email: u.email || userData.email,
          phone: u.phone || userData.phone,
          role: u.role,
          verified: u.verified || false,
          avatar: u.avatar || null,
        };
        persistUser(userObj);
        return { success: true };
      }
      return { success: false, error: res.message || 'Registration failed.' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [persistUser]);

  const logout = useCallback(async () => {
    await authService.logout();
    persistUser(null);
  }, [persistUser]);

  const verifyEmail = useCallback(async (code) => {
    setIsLoading(true);
    try {
      const res = await authService.verifyEmail(code);
      if (res.success) {
        const updated = { ...user, verified: true };
        persistUser(updated);
        if (user?.id) {
          mockDb.users.update(user.id, { verified: true });
        }
        return { success: true };
      }
      return { success: false, error: res.message || 'Invalid verification code.' };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, [user, persistUser]);

  const refreshUser = useCallback(async () => {
    // Called after profile updates to sync local state
    // In production: const updated = await authApi.me(); persistUser(updated);
    const stored = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
    if (stored) setUser(JSON.parse(stored));
  }, []);

  // ── Derived role helpers ─────────────────────────────────────────────────────
  const role            = user?.role ?? null;
  const isAuthenticated = !!user;
  const isAdmin         = role === ROLES.ADMIN;
  const isOfficer       = role === ROLES.OFFICER || role === ROLES.ADMIN;
  const isInspector     = role === ROLES.INSPECTOR;
  const isLawyer        = role === ROLES.LAWYER;
  const isRegistry      = role === ROLES.REGISTRY;
  const isBuyer         = role === ROLES.BUYER;
  const isSeller        = role === ROLES.SELLER;

  const hasRole = useCallback((...roles) => roles.includes(role), [role]);

  const value = {
    user, isLoading, isAuthenticated,
    role, isAdmin, isOfficer, isInspector, isLawyer, isRegistry, isBuyer, isSeller,
    hasRole,
    login, register, logout, verifyEmail, refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
