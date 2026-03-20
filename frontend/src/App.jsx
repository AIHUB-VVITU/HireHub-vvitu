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
import DirectorLogin from './pages/cdc_director/DirectorLogin';
import DirectorSignup from './pages/cdc_director/DirectorSignup';
import HodLogin from './pages/hod/Login';
import HodSignup from './pages/hod/Signup';
import CounselorLogin from './pages/counselor/Login';
import CounselorSignup from './pages/counselor/Signup';
import ParentLogin from './pages/parent/Login';
import ParentSignup from './pages/parent/Signup';
import AlumniLogin from './pages/alumni/Login';
import AlumniSignup from './pages/alumni/Signup';
import AlumniTalksPublic from './pages/alumni/AlumniTalksPublic';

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
import DirectorRoutes from "./pages/cdc_director/DirectorRoutes";
import HodRoutes from "./pages/hod/HodRoutes";
import CounselorRoutes from "./pages/counselor/CounselorRoutes";
import ParentRoutes from "./pages/parent/ParentRoutes";
import AlumniRoutes from "./pages/alumni/AlumniRoutes";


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
                <Route path="/alumni-talks" element={<AlumniTalksPublic />} />
                
                {/* Legacy routes (redirect to role selection) */}
                <Route path="/login" element={<SelectRolePage />} />
                <Route path="/signup" element={<SelectRolePage />} />

                {/* ---------- Student Authentication ---------- */}
                <Route path="/student/login" element={<StudentLogin />} />
                <Route path="/student/signup" element={<StudentSignup />} />

                {/* ---------- CDC Member Authentication ---------- */}
                <Route path="/cdc/login" element={<CDCLogin />} />
                <Route path="/cdc/signup" element={<CDCSignup />} />

                {/* ---------- CDC Director Authentication ---------- */}
                <Route path="/director/login" element={<DirectorLogin />} />
                <Route path="/director/signup" element={<DirectorSignup />} />

                {/* ---------- HOD Authentication ---------- */}
                <Route path="/hod/login" element={<HodLogin />} />
                <Route path="/hod/signup" element={<HodSignup />} />

                {/* ---------- Counselor Authentication ---------- */}
                <Route path="/counselor/login" element={<CounselorLogin />} />
                <Route path="/counselor/signup" element={<CounselorSignup />} />

                {/* ---------- Parent Authentication ---------- */}
                <Route path="/parent/login" element={<ParentLogin />} />
                <Route path="/parent/signup" element={<ParentSignup />} />

                {/* ---------- Alumni Authentication ---------- */}
                <Route path="/alumni/login" element={<AlumniLogin />} />
                <Route path="/alumni/signup" element={<AlumniSignup />} />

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

                {/* ---------- CDC Director Routes ---------- */}
                <Route
                  path="/director/*"
                  element={
                    <ProtectedRoute role="cdc_director">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<DirectorRoutes />} />
                </Route>

                {/* ---------- HOD Routes ---------- */}
                <Route
                  path="/hod/*"
                  element={
                    <ProtectedRoute role="hod">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<HodRoutes />} />
                </Route>

                {/* ---------- Counselor Routes ---------- */}
                <Route
                  path="/counselor/*"
                  element={
                    <ProtectedRoute role="counselor">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<CounselorRoutes />} />
                </Route>

                {/* ---------- Parent Routes ---------- */}
                <Route
                  path="/parent/*"
                  element={
                    <ProtectedRoute role="parent">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<ParentRoutes />} />
                </Route>

                {/* ---------- Alumni Routes ---------- */}
                <Route
                  path="/alumni/*"
                  element={
                    <ProtectedRoute role="alumni">
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="*" element={<AlumniRoutes />} />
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
