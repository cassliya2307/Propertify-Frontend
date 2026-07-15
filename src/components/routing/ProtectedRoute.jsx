/**
 * Role-based route guards for all portals.
 *
 * Exports:
 *  - ProtectedRoute  — any authenticated user
 *  - PublicRoute     — unauthenticated only (redirects logged-in users to their portal)
 *  - AdminRoute      — ADMIN role
 *  - OfficerRoute    — OFFICER role
 *  - InspectorRoute  — INSPECTOR role
 *  - LawyerRoute     — LAWYER role
 *  - RegistryRoute   — REGISTRY role
 *  - BuyerRoute      — BUYER role
 *  - SellerRoute     — SELLER role
 *  - RoleRoute       — generic, accepts an array of allowed roles
 */
import { Navigate } from 'react-router-dom';
import { useAuth }  from '../../contexts/AuthContext.jsx';
import { ROLES, ROLE_HOME } from '../../constants/index.js';

// ── Loading spinner (shown during auth hydration) ──────────────────────────────
function AuthSpinner() {
  return (
    <div style={{
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      height:         '100vh',
      background:     '#FAFAFA',
    }}>
      <div style={{
        width:           32,
        height:          32,
        border:          '3px solid #E5E5E5',
        borderTopColor:  'var(--color-primary, #14532d)',
        borderRadius:    '50%',
        animation:       'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function roleHome(roles, profileType) {
  if (roles?.includes(ROLES.PROPERTY_OWNER)) {
    if (!profileType || profileType === 'NONE') return '/onboarding';
    if (profileType === 'BUYER') return '/buyer';
    if (profileType === 'SELLER') return '/seller';
    const lastWorkspace = localStorage.getItem('lastWorkspace');
    return lastWorkspace || '/buyer'; // Default for BOTH
  }
  if (roles?.includes(ROLES.ADMIN)) return ROLE_HOME[ROLES.ADMIN];
  if (roles?.includes(ROLES.OFFICER)) return ROLE_HOME[ROLES.OFFICER];
  if (roles?.includes(ROLES.INSPECTOR)) return ROLE_HOME[ROLES.INSPECTOR];
  if (roles?.includes(ROLES.LAWYER)) return ROLE_HOME[ROLES.LAWYER];
  if (roles?.includes(ROLES.REGISTRY)) return ROLE_HOME[ROLES.REGISTRY];
  return '/dashboard';
}

// ── ProtectedRoute — any authenticated user ────────────────────────────────────
export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

// ── PublicRoute — unauthenticated only ────────────────────────────────────────
export function PublicRoute({ children }) {
  const { isAuthenticated, roles, profileType, isLoading } = useAuth();
  if (isLoading)       return <AuthSpinner />;
  if (isAuthenticated) return <Navigate to={roleHome(roles, profileType)} replace />;
  return children;
}

// ── RoleRoute — generic guard, accepts array of allowed roles ─────────────────
export function RoleRoute({ children, allowedRoles, fallback }) {
  const { isAuthenticated, roles, profileType, isLoading, hasRole } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  if (!hasRole(...allowedRoles)) {
    return <Navigate to={fallback || roleHome(roles, profileType)} replace />;
  }
  return children;
}

// ── AdminRoute ────────────────────────────────────────────────────────────────
export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin)         return <Navigate to={roleHome(roles, profileType)} replace />;
  return children;
}

// ── OfficerRoute ──────────────────────────────────────────────────────────────
export function OfficerRoute({ children }) {
  const { isAuthenticated, isOfficer, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isOfficer) {
    return <Navigate to={roleHome(roles, profileType)} replace />;
  }
  return children;
}

// ── InspectorRoute ────────────────────────────────────────────────────────────
export function InspectorRoute({ children }) {
  const { isAuthenticated, isInspector, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isInspector) {
    return <Navigate to={roleHome(roles, profileType)} replace />;
  }
  return children;
}

// ── LawyerRoute ───────────────────────────────────────────────────────────────
export function LawyerRoute({ children }) {
  const { isAuthenticated, isLawyer, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isLawyer) {
    return <Navigate to={roleHome(roles, profileType)} replace />;
  }
  return children;
}

// ── RegistryRoute ─────────────────────────────────────────────────────────────
export function RegistryRoute({ children }) {
  const { isAuthenticated, isRegistry, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isRegistry) {
    return <Navigate to={roleHome(roles, profileType)} replace />;
  }
  return children;
}

// ── BuyerRoute ────────────────────────────────────────────────────────────────
export function BuyerRoute({ children }) {
  const { isAuthenticated, isBuyer, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isBuyer) {
    return <Navigate to={roleHome(roles, profileType)} replace />;
  }
  return children;
}

// ── SellerRoute ───────────────────────────────────────────────────────────────
export function SellerRoute({ children }) {
  const { isAuthenticated, isSeller, roles, profileType, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isSeller) {
    return <Navigate to={roleHome(roles, profileType)} replace />;
  }
  return children;
}
