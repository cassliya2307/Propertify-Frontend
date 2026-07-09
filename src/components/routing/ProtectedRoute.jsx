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
function roleHome(role) {
  return ROLE_HOME[role] || '/dashboard';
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
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)       return <AuthSpinner />;
  if (isAuthenticated) return <Navigate to={roleHome(role)} replace />;
  return children;
}

// ── RoleRoute — generic guard, accepts array of allowed roles ─────────────────
export function RoleRoute({ children, roles, fallback }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!roles.includes(role)) {
    return <Navigate to={fallback || roleHome(role)} replace />;
  }
  return children;
}

// ── AdminRoute ────────────────────────────────────────────────────────────────
export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin)         return <Navigate to={roleHome(role)} replace />;
  return children;
}

// ── OfficerRoute ──────────────────────────────────────────────────────────────
export function OfficerRoute({ children }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // Admins can also access officer portal
  if (role !== ROLES.OFFICER && role !== ROLES.ADMIN) {
    return <Navigate to={roleHome(role)} replace />;
  }
  return children;
}

// ── InspectorRoute ────────────────────────────────────────────────────────────
export function InspectorRoute({ children }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== ROLES.INSPECTOR && role !== ROLES.ADMIN) {
    return <Navigate to={roleHome(role)} replace />;
  }
  return children;
}

// ── LawyerRoute ───────────────────────────────────────────────────────────────
export function LawyerRoute({ children }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== ROLES.LAWYER && role !== ROLES.ADMIN) {
    return <Navigate to={roleHome(role)} replace />;
  }
  return children;
}

// ── RegistryRoute ─────────────────────────────────────────────────────────────
export function RegistryRoute({ children }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== ROLES.REGISTRY && role !== ROLES.ADMIN) {
    return <Navigate to={roleHome(role)} replace />;
  }
  return children;
}

// ── BuyerRoute ────────────────────────────────────────────────────────────────
export function BuyerRoute({ children }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== ROLES.BUYER && role !== ROLES.ADMIN) {
    return <Navigate to={roleHome(role)} replace />;
  }
  return children;
}

// ── SellerRoute ───────────────────────────────────────────────────────────────
export function SellerRoute({ children }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading)        return <AuthSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role !== ROLES.SELLER && role !== ROLES.ADMIN) {
    return <Navigate to={roleHome(role)} replace />;
  }
  return children;
}
