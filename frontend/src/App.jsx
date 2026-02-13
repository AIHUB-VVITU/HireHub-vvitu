import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth, ROLES, ROLE_DASHBOARD_PATHS } from './context/AuthContext';
import { ThemeContextProvider } from './context/ThemeContext';
import { UIPreferencesProvider } from './context/UIPreferencesContext';

// ============ Student Pages ============
import HomePage from './pages/landing/HomePage';
import StudentDashboard from './pages/dashboard/DashboardHome';
import ActiveDrives from './pages/dashboard/ActiveDrives';
import DriveDetail from './pages/DriveDetail';
import ProfileView from './pages/profile/ProfileView';
import MyApplications from './pages/applications/MyApplications';
import ApplicationDetail from './pages/ApplicationDetail';
import DocumentLibrary from './pages/documents/DocumentLibrary';
import CalendarView from './pages/calendar/CalendarView';
import NotificationCenter from './pages/notifications/NotificationCenter';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import SupportDirectory from './pages/SupportDirectory';

// ============ CDC Pages ============
import CDCDashboard from './pages/cdc/DashboardHome';
import CreateJobNotification from './pages/cdc/CreateJobNotification';
import ViewJobNotifications from './pages/cdc/ViewJobNotifications';
import JobNotificationDetail from './pages/cdc/JobNotificationDetail';

// ============ Auth Pages ============
import RoleSelect from './pages/auth/RoleSelect';
import StaffLogin from './pages/auth/StaffLogin';
import OAuthSuccess from './pages/auth/OAuthSuccess';
import LoginError from './pages/auth/LoginError';

// ============ Placeholder Pages ============
import UnderConstruction from './pages/UnderConstruction';

// ============ Common Pages ============
import NotFound from './pages/NotFound';

// ============ Components & Layout ============
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleBasedRoute from './components/common/RoleBasedRoute';
import MainLayout from './components/layout/MainLayout';

/* ---------- React Query Client ---------- */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

/* ========================
   Route Guard Components
========================= */

// Landing Route — redirects authenticated users to their dashboard
const LandingRoute = ({ children }) => {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    const dashboardPath = ROLE_DASHBOARD_PATHS[role] || '/student/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
};

// Public Route — only for unauthenticated users
const PublicRoute = ({ children }) => {
  const { isAuthenticated, role } = useAuth();
  if (isAuthenticated) {
    const dashboardPath = ROLE_DASHBOARD_PATHS[role] || '/student/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }
  return children;
};

// Unauthorized page
const Unauthorized = () => (
  <div style={{ padding: '40px', textAlign: 'center' }}>
    <h1>Access Denied</h1>
    <p>You don't have permission to access this page.</p>
    <button onClick={() => window.location.href = '/'}>Go Home</button>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeContextProvider>
            <UIPreferencesProvider>
              <AuthProvider>

                {/* Toast Notifications */}
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 3000,
                    style: { background: '#363636', color: '#fff' },
                    success: {
                      duration: 3000,
                      iconTheme: { primary: '#28A745', secondary: '#fff' },
                    },
                    error: {
                      duration: 4000,
                      iconTheme: { primary: '#DC3545', secondary: '#fff' },
                    },
                  }}
                />

                <Routes>
                  {/* ===== ROOT & LANDING ===== */}
                  <Route path="/" element={<LandingRoute><HomePage /></LandingRoute>} />

                  {/* ===== AUTH ROUTES ===== */}
                  <Route path="/auth/role-select" element={<PublicRoute><RoleSelect /></PublicRoute>} />
                  <Route path="/auth/staff-login" element={<PublicRoute><StaffLogin /></PublicRoute>} />
                  <Route path="/auth/oauth-success" element={<OAuthSuccess />} />
                  <Route path="/auth/login-error" element={<LoginError />} />

                  {/* Legacy routes → redirect to role-select */}
                  <Route path="/auth/login" element={<Navigate to="/auth/role-select" replace />} />
                  <Route path="/auth/signup" element={<Navigate to="/auth/role-select" replace />} />
                  <Route path="/student/login" element={<Navigate to="/auth/role-select" replace />} />
                  <Route path="/student/signup" element={<Navigate to="/auth/role-select" replace />} />
                  <Route path="/cdc/login" element={<Navigate to="/auth/role-select" replace />} />

                  {/* ===== UNAUTHORIZED ===== */}
                  <Route path="/unauthorized" element={<Unauthorized />} />

                  {/* ===== STUDENT ROUTES ===== */}
                  <Route
                    element={
                      <RoleBasedRoute requiredRoles={ROLES.STUDENT}>
                        <MainLayout />
                      </RoleBasedRoute>
                    }
                  >
                    <Route path="/student/dashboard" element={<ErrorBoundary><StudentDashboard /></ErrorBoundary>} />
                    <Route path="/student/drives" element={<ErrorBoundary><ActiveDrives /></ErrorBoundary>} />
                    <Route path="/student/drives/:id" element={<ErrorBoundary><DriveDetail /></ErrorBoundary>} />
                    <Route path="/student/profile" element={<ErrorBoundary><ProfileView /></ErrorBoundary>} />
                    <Route path="/student/applications" element={<ErrorBoundary><MyApplications /></ErrorBoundary>} />
                    <Route path="/student/applications/:id" element={<ErrorBoundary><ApplicationDetail /></ErrorBoundary>} />
                    <Route path="/student/documents" element={<ErrorBoundary><DocumentLibrary /></ErrorBoundary>} />
                    <Route path="/student/calendar" element={<ErrorBoundary><CalendarView /></ErrorBoundary>} />
                    <Route path="/student/analytics" element={<ErrorBoundary><AnalyticsPage /></ErrorBoundary>} />
                    <Route path="/student/notifications" element={<ErrorBoundary><NotificationCenter /></ErrorBoundary>} />
                    <Route path="/student/support" element={<ErrorBoundary><SupportDirectory /></ErrorBoundary>} />
                  </Route>

                  {/* ===== CDC ROUTES (Admin, Director, Member) ===== */}
                  <Route
                    element={
                      <RoleBasedRoute requiredRoles={[ROLES.CDC, ROLES.ADMIN, ROLES.CDC_ADMIN, ROLES.CDC_DIRECTOR, ROLES.CDC_MEMBER]}>
                        <MainLayout />
                      </RoleBasedRoute>
                    }
                  >
                    <Route path="/cdc/dashboard" element={<ErrorBoundary><CDCDashboard /></ErrorBoundary>} />
                    <Route path="/cdc/create-job-notification" element={<ErrorBoundary><CreateJobNotification /></ErrorBoundary>} />
                    <Route path="/cdc/job-notifications" element={<ErrorBoundary><ViewJobNotifications /></ErrorBoundary>} />
                    <Route path="/cdc/job-notifications/:id" element={<ErrorBoundary><JobNotificationDetail /></ErrorBoundary>} />
                    <Route path="/cdc/edit-job-notification/:id" element={<ErrorBoundary><CreateJobNotification /></ErrorBoundary>} />
                  </Route>

                  {/* ===== RECRUITER ROUTES ===== */}
                  <Route
                    element={
                      <RoleBasedRoute requiredRoles={ROLES.RECRUITER}>
                        <MainLayout />
                      </RoleBasedRoute>
                    }
                  >
                    <Route path="/recruiter/dashboard" element={<ErrorBoundary><NotFound /></ErrorBoundary>} />
                  </Route>

                  {/* ===== UNDER CONSTRUCTION ROUTES ===== */}
                  <Route path="/hod/dashboard" element={<UnderConstruction roleName="HOD Dashboard" />} />
                  <Route path="/cdc-incharge/dashboard" element={<UnderConstruction roleName="CDC Incharge Dashboard" />} />
                  <Route path="/counsellor/dashboard" element={<UnderConstruction roleName="Counsellor Dashboard" />} />
                  <Route path="/parents/dashboard" element={<UnderConstruction roleName="Parents Dashboard" />} />
                  <Route path="/outreach/dashboard" element={<UnderConstruction roleName="Outreach / Stakeholder Dashboard" />} />

                  {/* ===== 404 ===== */}
                  <Route path="*" element={<NotFound />} />
                </Routes>

              </AuthProvider>
            </UIPreferencesProvider>
          </ThemeContextProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
