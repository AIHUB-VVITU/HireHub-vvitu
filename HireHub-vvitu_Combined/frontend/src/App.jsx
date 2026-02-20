import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeContextProvider } from './context/ThemeContext';
import { UIPreferencesProvider } from './context/UIPreferencesContext';

// Pages
import HomePage from './pages/students/landing/HomePage';
import SelectRolePage from './pages/auth/SelectRolePage';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

// Role-specific Auth Pages
import StudentLogin from './pages/student/StudentLogin';
import StudentSignup from './pages/student/StudentSignup';
import CDCLogin from './pages/cdc_member/CDCLogin';
import CDCSignup from './pages/cdc_member/CDCSignup';

import DashboardHome from './pages/students/dashboard/DashboardHome';
import ActiveDrives from './pages/students/dashboard/ActiveDrives';
import DriveDetail from './pages/DriveDetail';
import ProfileView from './pages/students/profile/ProfileView';
import MyApplications from './pages/students/applications/MyApplications';
import ApplicationDetail from './pages/ApplicationDetail';
import DocumentLibrary from './pages/students/documents/DocumentLibrary';
import NotificationCenter from './pages/students/notifications/NotificationCenter';
import AnalyticsPage from './pages/Analytics';
import SupportDirectory from './pages/SupportDirectory';
import NotFound from './pages/NotFound';

// Components
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layout
import MainLayout from './components/layout/MainLayout';

// Role Based Routes
import StudentRoutes from "./pages/students/StudentRoutes";
import CdcRoutes from "./pages/cdc_member/CdcRoutes";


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
                {/* ---------- Public ---------- */}
                <Route path="/" element={<HomePage />} />
                <Route path="/select-role" element={<SelectRolePage />} />
                
                {/* Legacy routes (redirect to role selection) */}
                <Route path="/login" element={<SelectRolePage />} />
                <Route path="/signup" element={<SelectRolePage />} />

                {/* ---------- Student Authentication ---------- */}
                <Route path="/student/login" element={<StudentLogin />} />
                <Route path="/student/signup" element={<StudentSignup />} />

                {/* ---------- CDC Member Authentication ---------- */}
                <Route path="/cdc/login" element={<CDCLogin />} />
                <Route path="/cdc/signup" element={<CDCSignup />} />

                {/* ---------- Student Routes ---------- */}
                <Route
                  path="/student/*"
                  element={
                    <ProtectedRoute role="student">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<StudentRoutes />} />
                </Route>

                {/* ---------- CDC Member Routes ---------- */}
                <Route
                  path="/cdc/*"
                  element={
                    <ProtectedRoute role="cdc_member">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<CdcRoutes />} />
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
