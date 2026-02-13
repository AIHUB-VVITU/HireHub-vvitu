import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeContextProvider } from './context/ThemeContext';
import { UIPreferencesProvider } from './context/UIPreferencesContext';

// Pages
import HomePage from './pages/landing/HomePage';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import DashboardHome from './pages/dashboard/DashboardHome';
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
import NotFound from './pages/NotFound';

// Components
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layout
import MainLayout from './components/layout/MainLayout';

/* -----------------------------
   React Query Client
------------------------------ */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

/* -----------------------------
   Public Route Guard
------------------------------ */
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/student/dashboard" replace /> : children;
};

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeContextProvider>
            <UIPreferencesProvider>
              <AuthProvider>

              {/* 🔔 Toast Notifications — YOUR ORIGINAL STYLING KEPT */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#28A745',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    duration: 4000,
                    iconTheme: {
                      primary: '#DC3545',
                      secondary: '#fff',
                    },
                  },
                }}
              />

              <Routes>
                {/* ---------- Home Page ---------- */}
                <Route path="/" element={<Navigate to="/student/" replace />} />
                <Route path="/student/" element={<HomePage />} />
                
                {/* ---------- Public Routes ---------- */}
                <Route
                  path="/student/login"
                  element={
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  }
                />
                <Route
                  path="/student/signup"
                  element={
                    <PublicRoute>
                      <Signup />
                    </PublicRoute>
                  }
                />

                {/* ---------- Protected Routes ---------- */}
                <Route
                  element={
                    <ProtectedRoute>
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/student/dashboard" element={<ErrorBoundary><DashboardHome /></ErrorBoundary>} />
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

                {/* ---------- 404 ---------- */}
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
