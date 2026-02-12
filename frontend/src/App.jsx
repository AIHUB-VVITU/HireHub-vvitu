import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeContextProvider } from './context/ThemeContext';

// Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import DashboardHome from './pages/dashboard/DashboardHome';
import ActiveDrives from './pages/dashboard/ActiveDrives';
import DriveDetail from './pages/DriveDetail';
import ProfileView from './pages/profile/ProfileView';
import MyApplications from './pages/applications/MyApplications';
import ApplicationDetail from './pages/ApplicationDetail';
import AnnouncementsList from './pages/announcements/AnnouncementsList';
import AnnouncementDetail from './components/announcements/AnnouncementDetail';
import DocumentLibrary from './pages/documents/DocumentLibrary';
import CalendarView from './pages/calendar/CalendarView';
import NotificationCenter from './pages/notifications/NotificationCenter';
import ResourcesHub from './pages/ResourcesHub';
import MockTest from './pages/MockTest';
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
  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeContextProvider>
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
                {/* ---------- Public Routes ---------- */}
                <Route
                  path="/login"
                  element={
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  }
                />
                <Route
                  path="/signup"
                  element={
                    <PublicRoute>
                      <Signup />
                    </PublicRoute>
                  }
                />

                {/* ---------- Protected Routes ---------- */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardHome />} />
                  <Route path="drives" element={<ActiveDrives />} />
                  <Route path="drives/:id" element={<DriveDetail />} />
                  <Route path="profile" element={<ProfileView />} />
                  <Route path="applications" element={<MyApplications />} />
                  <Route path="applications/:id" element={<ApplicationDetail />} />
                  <Route path="announcements" element={<AnnouncementsList />} />
                  <Route path="announcements/:id" element={<AnnouncementDetail />} />
                  <Route path="documents" element={<DocumentLibrary />} />
                  <Route path="calendar" element={<CalendarView />} />
                  <Route path="notifications" element={<NotificationCenter />} />
                  <Route path="resources" element={<ResourcesHub />} />
                  <Route path="mock-test/:testId" element={<MockTest />} />
                  <Route path="support" element={<SupportDirectory />} />
                </Route>

                {/* ---------- 404 ---------- */}
                <Route path="*" element={<NotFound />} />
              </Routes>

            </AuthProvider>
          </ThemeContextProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
