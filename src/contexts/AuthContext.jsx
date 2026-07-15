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
  const [isLoading, setIsLoading] = useState(true);

  const persistUser = useCallback((userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(userData));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
  }, []);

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

  useEffect(() => {
    const handler = () => persistUser(null);
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, [persistUser]);

  const mapBackendUser = (u) => ({
    id: u.id,
    name: u.name || u.fullName || '',
    email: u.email,
    phone: u.phoneNumber || u.phone,
    roles: u.roles || (u.role ? [u.role] : []),
    profileType: u.profileType || 'NONE',
    status: u.status || 'ACTIVE',
    emailVerified: u.emailVerified || u.verified || false,
    avatar: u.avatar || null,
  });

  // ── Actions ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      const res = await authService.login(email, password);
      if (res.success && res.data) {
        const u = res.data.user || res.data;
        const userObj = mapBackendUser(u);
        persistUser(userObj);

        // Routing logic based on roles and profileType
        let redirectTo = '/dashboard';
        if (userObj.roles.includes('ADMINISTRATOR')) redirectTo = '/admin';
        else if (userObj.roles.includes('VERIFICATION_OFFICER')) redirectTo = '/officer';
        else if (userObj.roles.includes('INSPECTOR')) redirectTo = '/inspector';
        else if (userObj.roles.includes('LEGAL_OFFICER')) redirectTo = '/lawyer';
        else if (userObj.roles.includes('LAND_REGISTRY_OFFICER')) redirectTo = '/registry';
        else if (userObj.roles.includes('PROPERTY_OWNER')) {
          if (userObj.profileType === 'NONE') redirectTo = '/onboarding';
          else if (userObj.profileType === 'BUYER') redirectTo = '/buyer';
          else if (userObj.profileType === 'SELLER') redirectTo = '/seller';
          else {
            const lastWorkspace = localStorage.getItem('lastWorkspace');
            redirectTo = lastWorkspace || '/buyer'; // default BOTH
          }
        }
        return { success: true, redirectTo };
      }
      return { success: false, error: res.message || 'Invalid email or password.' };
    } catch (err) {
      let msg = err.message;
      if (err.data && typeof err.data === 'object') msg = Object.values(err.data).join(', ');
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  }, [persistUser]);

  const register = useCallback(async (userData) => {
    setIsLoading(true);
    try {
      const res = await authService.register({
        email:       userData.email,
        firstName:   userData.firstName,
        lastName:    userData.lastName,
        phoneNumber: userData.phoneNumber,
        password:    userData.password,
      });
      if (res.success && res.data) {
        // Do NOT persistUser here. Registration does not return a JWT token.
        // The user must log in to get a token and become authenticated.
        return { success: true };
      }
      return { success: false, error: res.message || 'Registration failed.' };
    } catch (err) {
      let msg = err.message;
      if (err.data && typeof err.data === 'object') msg = Object.values(err.data).join(', ');
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  }, [login]);

  const logout = useCallback(async () => {
    await authService.logout();
    persistUser(null);
  }, [persistUser]);

  const verifyEmail = useCallback(async (token) => {
    setIsLoading(true);
    try {
      const res = await authService.verifyEmail(token);
      if (res.success) {
        const updated = { ...user, emailVerified: true };
        persistUser(updated);
        if (user?.id) {
          mockDb.users.update(user.id, { emailVerified: true, verified: true });
        }
        return { success: true };
      }
      return { success: false, error: res.message || 'Invalid verification token.' };
    } catch (err) {
      let msg = err.message;
      if (err.data && typeof err.data === 'object') msg = Object.values(err.data).join(', ');
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  }, [user, persistUser]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authService.getMe();
      if (res.success && res.data) {
        persistUser(mapBackendUser(res.data));
      }
    } catch (e) {
      console.error('Failed to refresh user', e);
    }
  }, [persistUser]);

  // ── Derived role helpers ─────────────────────────────────────────────────────
  const roles           = user?.roles || [];
  const profileType     = user?.profileType ?? 'NONE';
  const isAuthenticated = !!user;
  
  const isAdmin         = roles.includes('ADMINISTRATOR');
  const isOfficer       = roles.includes('VERIFICATION_OFFICER') || isAdmin;
  const isInspector     = roles.includes('INSPECTOR') || isAdmin;
  const isLawyer        = roles.includes('LEGAL_OFFICER') || isAdmin;
  const isRegistry      = roles.includes('LAND_REGISTRY_OFFICER') || isAdmin;
  
  // Buyer/Seller checks based on PROPERTY_OWNER role AND profileType
  const isBuyer         = (roles.includes('PROPERTY_OWNER') && (profileType === 'BUYER' || profileType === 'BOTH')) || isAdmin;
  const isSeller        = (roles.includes('PROPERTY_OWNER') && (profileType === 'SELLER' || profileType === 'BOTH')) || isAdmin;

  const hasRole = useCallback((...checkRoles) => checkRoles.some(r => roles.includes(r)), [roles]);

  const value = {
    user, isLoading, isAuthenticated,
    roles, profileType, isAdmin, isOfficer, isInspector, isLawyer, isRegistry, isBuyer, isSeller,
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

