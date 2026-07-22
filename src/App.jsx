import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import {
  ProtectedRoute,
  PublicRoute,
  AdminRoute,
  OfficerRoute,
  InspectorRoute,
  LawyerRoute,
  RegistryRoute,
  BuyerRoute,
  SellerRoute
} from './components/routing/ProtectedRoute.jsx';

// Page Components
import HomePage from './components/pages/HomePage.jsx';
import LoginPage from './components/pages/LoginPage.jsx';
import RegisterPage from './components/pages/RegisterPage.jsx';
import DashboardPage from './components/pages/DashboardPage.jsx';
import VerifyEmailPage from './components/pages/VerifyEmailPage.jsx';
import OnboardingPage from './components/pages/OnboardingPage.jsx';

// Admin Components
import AdminLayout from './admin/layout/AdminLayout.jsx';
import DashboardOverview from './admin/pages/DashboardOverview.jsx';
import UsersPage from './admin/pages/UsersPage.jsx';
import PropertiesPage from './admin/pages/PropertiesPage.jsx';
import VerificationPage from './admin/pages/VerificationPage.jsx';
import DocumentsPage from './admin/pages/DocumentsPage.jsx';
import TrustScoresPage from './admin/pages/TrustScoresPage.jsx';
import PaymentsPage from './admin/pages/PaymentsPage.jsx';
import EscrowPage from './admin/pages/EscrowPage.jsx';
import InsurancePage from './admin/pages/InsurancePage.jsx';
import ClaimsPage from './admin/pages/ClaimsPage.jsx';

// Role-specific Dashboards for Admin view
import BuyersAdminDashboard from './admin/pages/BuyersAdminDashboard.jsx';
import SellersAdminDashboard from './admin/pages/SellersAdminDashboard.jsx';
import OfficerDashboard from './admin/pages/OfficerDashboard.jsx';
import InspectorDashboard from './admin/pages/InspectorDashboard.jsx';
import LawyerDashboard from './admin/pages/LawyerDashboard.jsx';
import RegistryDashboard from './admin/pages/RegistryDashboard.jsx';
import AdminReportsPage from './admin/pages/AdminReportsPage.jsx';
import AdminAuditLogsPage from './admin/pages/AdminAuditLogsPage.jsx';
import AdminNotificationsPage from './admin/pages/AdminNotificationsPage.jsx';
import AdminSettingsPage from './admin/pages/AdminSettingsPage.jsx';

// Buyer Portal Layout (eager — route wrapper)
import BuyerPortal from './buyer/BuyerPortal.jsx';
// Buyer Pages (lazy)
const BuyerDashboard           = lazy(() => import('./buyer/BuyerDashboard.jsx'));
const BuyerBrowseProperties    = lazy(() => import('./buyer/BuyerBrowseProperties.jsx'));
const BuyerSavedProperties     = lazy(() => import('./buyer/BuyerSavedProperties.jsx'));
const BuyerPurchaseRequests    = lazy(() => import('./buyer/BuyerPurchaseRequests.jsx'));
const BuyerVerificationStatus  = lazy(() => import('./buyer/BuyerVerificationStatus.jsx'));
const BuyerDocuments           = lazy(() => import('./buyer/BuyerDocuments.jsx'));
const BuyerPayments            = lazy(() => import('./buyer/BuyerPayments.jsx'));
const BuyerInsurance           = lazy(() => import('./buyer/BuyerInsurance.jsx'));
const BuyerMessages            = lazy(() => import('./buyer/BuyerMessages.jsx'));
const BuyerSupport             = lazy(() => import('./buyer/BuyerSupport.jsx'));
const BuyerSettings            = lazy(() => import('./buyer/BuyerSettings.jsx'));
const BuyerTrustScore          = lazy(() => import('./buyer/BuyerTrustScore.jsx'));
const BuyerNotifications       = lazy(() => import('./buyer/BuyerNotifications.jsx'));
const BuyerVerifyExternal      = lazy(() => import('./buyer/BuyerVerifyExternal.jsx'));

// Seller Portal Layout (eager)
import SellerPortal from './seller/SellerPortal.jsx';
// Seller Pages (lazy)
const SellerDashboard              = lazy(() => import('./seller/SellerDashboard.jsx'));
const SellerMyProperties           = lazy(() => import('./seller/SellerMyProperties.jsx'));
const SellerAddProperty            = lazy(() => import('./seller/SellerAddProperty.jsx'));
const SellerVerificationRequests   = lazy(() => import('./seller/SellerVerificationRequests.jsx'));
const SellerOffers                 = lazy(() => import('./seller/SellerOffers.jsx'));
const SellerBuyers                 = lazy(() => import('./seller/SellerBuyers.jsx'));
const SellerDocuments              = lazy(() => import('./seller/SellerDocuments.jsx'));
const SellerPayments               = lazy(() => import('./seller/SellerPayments.jsx'));
const SellerInsurance              = lazy(() => import('./seller/SellerInsurance.jsx'));
const SellerReports                = lazy(() => import('./seller/SellerReports.jsx'));
const SellerMessages               = lazy(() => import('./seller/SellerMessages.jsx'));
const SellerSettings               = lazy(() => import('./seller/SellerSettings.jsx'));
const SellerNotifications          = lazy(() => import('./seller/SellerNotifications.jsx'));

// Portal Layouts (eager — route wrappers)
import OfficerPortal   from './officer/OfficerPortal.jsx';
import InspectorPortal from './inspector/InspectorPortal.jsx';
import LawyerPortal    from './lawyer/LawyerPortal.jsx';
import RegistryPortal  from './registry/RegistryPortal.jsx';
// Officer Pages (lazy)
const OfficerDashboardView  = lazy(() => import('./officer/OfficerDashboard.jsx'));
const OfficerVerifications  = lazy(() => import('./officer/OfficerVerifications.jsx'));
const OfficerInspection     = lazy(() => import('./officer/OfficerInspection.jsx'));
const OfficerMap            = lazy(() => import('./officer/OfficerMap.jsx'));
const OfficerOwnership      = lazy(() => import('./officer/OfficerOwnership.jsx'));
const OfficerDocuments      = lazy(() => import('./officer/OfficerDocuments.jsx'));
const OfficerTrustScore     = lazy(() => import('./officer/OfficerTrustScore.jsx'));
const OfficerReports        = lazy(() => import('./officer/OfficerReports.jsx'));
const OfficerMessages       = lazy(() => import('./officer/OfficerMessages.jsx'));
const OfficerNotifications  = lazy(() => import('./officer/OfficerNotifications.jsx'));
const OfficerSettings       = lazy(() => import('./officer/OfficerSettings.jsx'));
// Inspector Pages (lazy)
const InspectorDashboardView     = lazy(() => import('./inspector/InspectorDashboard.jsx'));
const InspectorTodayInspections  = lazy(() => import('./inspector/InspectorTodayInspections.jsx'));
const InspectorSchedule          = lazy(() => import('./inspector/InspectorSchedule.jsx'));
const InspectorPropertyDetails   = lazy(() => import('./inspector/InspectorPropertyDetails.jsx'));
const InspectorChecklist         = lazy(() => import('./inspector/InspectorChecklist.jsx'));
const InspectorGPS               = lazy(() => import('./inspector/InspectorGPS.jsx'));
const InspectorPhotos            = lazy(() => import('./inspector/InspectorPhotos.jsx'));
const InspectorReports           = lazy(() => import('./inspector/InspectorReports.jsx'));
const InspectorMessages          = lazy(() => import('./inspector/InspectorMessages.jsx'));
const InspectorNotifications     = lazy(() => import('./inspector/InspectorNotifications.jsx'));
const InspectorSettings          = lazy(() => import('./inspector/InspectorSettings.jsx'));
// Lawyer Pages (lazy)
const LawyerDashboardView  = lazy(() => import('./lawyer/LawyerDashboard.jsx'));
const LawyerCases          = lazy(() => import('./lawyer/LawyerCases.jsx'));
const LawyerPropertyReview = lazy(() => import('./lawyer/LawyerPropertyReview.jsx'));
const LawyerDocuments      = lazy(() => import('./lawyer/LawyerDocuments.jsx'));
const LawyerContracts      = lazy(() => import('./lawyer/LawyerContracts.jsx'));
const LawyerOwnership      = lazy(() => import('./lawyer/LawyerOwnership.jsx'));
const LawyerRegistry       = lazy(() => import('./lawyer/LawyerRegistry.jsx'));
const LawyerDisputes       = lazy(() => import('./lawyer/LawyerDisputes.jsx'));
const LawyerReports        = lazy(() => import('./lawyer/LawyerReports.jsx'));
const LawyerMessages       = lazy(() => import('./lawyer/LawyerMessages.jsx'));
const LawyerNotifications  = lazy(() => import('./lawyer/LawyerNotifications.jsx'));
const LawyerSettings       = lazy(() => import('./lawyer/LawyerSettings.jsx'));
// Registry Pages (lazy)
const RegistryDashboardView  = lazy(() => import('./registry/RegistryDashboard.jsx'));
const RegistryQueue          = lazy(() => import('./registry/RegistryQueue.jsx'));
const RegistryOwnership      = lazy(() => import('./registry/RegistryOwnership.jsx'));
const RegistryLandRecords    = lazy(() => import('./registry/RegistryLandRecords.jsx'));
const RegistryTransfers      = lazy(() => import('./registry/RegistryTransfers.jsx'));
const RegistryCertificates   = lazy(() => import('./registry/RegistryCertificates.jsx'));
const RegistryApprovals      = lazy(() => import('./registry/RegistryApprovals.jsx'));
const RegistryAuditLogs      = lazy(() => import('./registry/RegistryAuditLogs.jsx'));
const RegistryReports        = lazy(() => import('./registry/RegistryReports.jsx'));
const RegistryMessages       = lazy(() => import('./registry/RegistryMessages.jsx'));
const RegistryNotifications  = lazy(() => import('./registry/RegistryNotifications.jsx'));
const RegistrySettings       = lazy(() => import('./registry/RegistrySettings.jsx'));

function PortalPageLoader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Loading PROPERTIFY...</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PortalPageLoader />}>
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          
          {/* Public Auth Routes */}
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

          {/* Protected User Routes */}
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
            element={<VerifyEmailPage />} 
          />
          <Route 
            path="/onboarding" 
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes - Requires admin role */}
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="analytics" element={<DashboardOverview />} />
            <Route path="properties" element={<PropertiesPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="verifications" element={<VerificationPage />} />
            <Route path="trust-scores" element={<TrustScoresPage />} />
            <Route path="insurance" element={<InsurancePage />} />
            <Route path="claims" element={<ClaimsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="escrow" element={<EscrowPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="buyers" element={<BuyersAdminDashboard />} />
            <Route path="sellers" element={<SellersAdminDashboard />} />
            <Route path="officers" element={<OfficerDashboard />} />
            <Route path="inspectors" element={<InspectorDashboard />} />
            <Route path="lawyers" element={<LawyerDashboard />} />
            <Route path="registry" element={<RegistryDashboard />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Buyer Routes - Protected */}
          <Route
            path="/buyer"
            element={
              <BuyerRoute>
                <BuyerPortal />
              </BuyerRoute>
            }
          >
            <Route index element={<BuyerDashboard />} />
            <Route path="properties" element={<BuyerBrowseProperties />} />
            <Route path="browse" element={<BuyerBrowseProperties />} />
            <Route path="saved" element={<BuyerSavedProperties />} />
            <Route path="purchases" element={<BuyerPurchaseRequests />} />
            <Route path="verifications" element={<BuyerVerificationStatus />} />
            <Route path="verify-external" element={<BuyerVerifyExternal />} />
            <Route path="trust-score" element={<BuyerTrustScore />} />
            <Route path="documents" element={<BuyerDocuments />} />
            <Route path="payments" element={<BuyerPayments />} />
            <Route path="insurance" element={<BuyerInsurance />} />
            <Route path="messages" element={<BuyerMessages />} />
            <Route path="notifications" element={<BuyerNotifications />} />
            <Route path="support" element={<BuyerSupport />} />
            <Route path="settings" element={<BuyerSettings />} />
          </Route>

          {/* Seller Routes - Protected */}
          <Route
            path="/seller"
            element={
              <SellerRoute>
                <SellerPortal />
              </SellerRoute>
            }
          >
            <Route index element={<SellerDashboard />} />
            <Route path="properties" element={<SellerMyProperties />} />
            <Route path="my-properties" element={<SellerMyProperties />} />
            <Route path="add-property" element={<SellerAddProperty />} />
            <Route path="add" element={<SellerAddProperty />} />
            <Route path="verifications" element={<SellerVerificationRequests />} />
            <Route path="verification-requests" element={<SellerVerificationRequests />} />
            <Route path="offers" element={<SellerOffers />} />
            <Route path="buyers" element={<SellerBuyers />} />
            <Route path="documents" element={<SellerDocuments />} />
            <Route path="payments" element={<SellerPayments />} />
            <Route path="insurance" element={<SellerInsurance />} />
            <Route path="analytics" element={<SellerReports />} />
            <Route path="reports" element={<SellerReports />} />
            <Route path="messages" element={<SellerMessages />} />
            <Route path="notifications" element={<SellerNotifications />} />
            <Route path="settings" element={<SellerSettings />} />
          </Route>

          {/* Officer Routes */}
          <Route
            path="/officer"
            element={
              <OfficerRoute>
                <OfficerPortal />
              </OfficerRoute>
            }
          >
            <Route index element={<OfficerDashboardView />} />
            <Route path="verifications" element={<OfficerVerifications />} />
            <Route path="inspection/:id" element={<OfficerInspection />} />
            <Route path="map" element={<OfficerMap />} />
            <Route path="ownership" element={<OfficerOwnership />} />
            <Route path="documents" element={<OfficerDocuments />} />
            <Route path="trust-score" element={<OfficerTrustScore />} />
            <Route path="reports" element={<OfficerReports />} />
            <Route path="messages" element={<OfficerMessages />} />
            <Route path="notifications" element={<OfficerNotifications />} />
            <Route path="settings" element={<OfficerSettings />} />
          </Route>

          {/* Inspector Routes */}
          <Route
            path="/inspector"
            element={
              <InspectorRoute>
                <InspectorPortal />
              </InspectorRoute>
            }
          >
            <Route index element={<InspectorDashboardView />} />
            <Route path="today" element={<InspectorTodayInspections />} />
            <Route path="schedule" element={<InspectorSchedule />} />
            <Route path="property/:id" element={<InspectorPropertyDetails />} />
            <Route path="checklist/:id" element={<InspectorChecklist />} />
            <Route path="gps" element={<InspectorGPS />} />
            <Route path="photos" element={<InspectorPhotos />} />
            <Route path="reports" element={<InspectorReports />} />
            <Route path="messages" element={<InspectorMessages />} />
            <Route path="notifications" element={<InspectorNotifications />} />
            <Route path="settings" element={<InspectorSettings />} />
          </Route>

          {/* Lawyer Routes */}
          <Route
            path="/lawyer"
            element={
              <LawyerRoute>
                <LawyerPortal />
              </LawyerRoute>
            }
          >
            <Route index element={<LawyerDashboardView />} />
            <Route path="cases" element={<LawyerCases />} />
            <Route path="property/:id" element={<LawyerPropertyReview />} />
            <Route path="documents" element={<LawyerDocuments />} />
            <Route path="contracts" element={<LawyerContracts />} />
            <Route path="ownership" element={<LawyerOwnership />} />
            <Route path="registry" element={<LawyerRegistry />} />
            <Route path="disputes" element={<LawyerDisputes />} />
            <Route path="reports" element={<LawyerReports />} />
            <Route path="messages" element={<LawyerMessages />} />
            <Route path="notifications" element={<LawyerNotifications />} />
            <Route path="settings" element={<LawyerSettings />} />
          </Route>

          {/* Registry Routes */}
          <Route
            path="/registry"
            element={
              <RegistryRoute>
                <RegistryPortal />
              </RegistryRoute>
            }
          >
            <Route index element={<RegistryDashboardView />} />
            <Route path="queue" element={<RegistryQueue />} />
            <Route path="ownership" element={<RegistryOwnership />} />
            <Route path="land-records" element={<RegistryLandRecords />} />
            <Route path="transfers" element={<RegistryTransfers />} />
            <Route path="certificates" element={<RegistryCertificates />} />
            <Route path="approvals" element={<RegistryApprovals />} />
            <Route path="audit-logs" element={<RegistryAuditLogs />} />
            <Route path="reports" element={<RegistryReports />} />
            <Route path="messages" element={<RegistryMessages />} />
            <Route path="notifications" element={<RegistryNotifications />} />
            <Route path="settings" element={<RegistrySettings />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<HomePage />} />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;