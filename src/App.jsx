import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { ProtectedRoute, PublicRoute } from './components/routing/ProtectedRoute.jsx';

// Page Components
import HomePage from './components/pages/HomePage.jsx';
import LoginPage from './components/pages/LoginPage.jsx';
import RegisterPage from './components/pages/RegisterPage.jsx';
import DashboardPage from './components/pages/DashboardPage.jsx';
import VerifyEmailPage from './components/pages/VerifyEmailPage.jsx';

// Admin Components
import AdminLayout from './admin/layout/AdminLayout.jsx';
import DashboardOverview from './admin/pages/DashboardOverview.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          
          {/* Public Auth Routes - Redirect to dashboard if authenticated */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            } 
          />

          {/* Protected Routes - Redirect to login if not authenticated */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/verify-email" 
            element={
              <ProtectedRoute>
                <VerifyEmailPage />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes - Protected */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="analytics" element={<DashboardOverview />} />
            <Route path="users" element={<DashboardOverview />} />
            <Route path="properties" element={<DashboardOverview />} />
            <Route path="verifications" element={<DashboardOverview />} />
            <Route path="trust-scores" element={<DashboardOverview />} />
            <Route path="insurance" element={<DashboardOverview />} />
            <Route path="claims" element={<DashboardOverview />} />
            <Route path="reports" element={<DashboardOverview />} />
            <Route path="audit-logs" element={<DashboardOverview />} />
            <Route path="notifications" element={<DashboardOverview />} />
            <Route path="settings" element={<DashboardOverview />} />
          </Route>

          {/* 404 - Catch all */}
          <Route path="*" element={<HomePage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;