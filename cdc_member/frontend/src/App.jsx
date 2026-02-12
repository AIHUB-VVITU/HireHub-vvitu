import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ThemeContextProvider } from './context/ThemeContext';

// Pages
import Login from './pages/Login';
import DashboardHome from './pages/DashboardHome';
import CreateJobNotification from './pages/CreateJobNotification';
import ViewJobNotifications from './pages/ViewJobNotifications';
import JobNotificationDetail from './pages/JobNotificationDetail';
import NotFound from './pages/NotFound';

// Components
import ErrorBoundary from './components/common/ErrorBoundary';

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

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeContextProvider>

            {/* Toast Notifications */}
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
              {/* Root redirect to login */}
              <Route path="/" element={<Navigate to="/cdc/login" replace />} />
              
              {/* Login Route (No Layout) */}
              <Route path="/cdc/login" element={<Login />} />
              
              {/* CDC Dashboard Routes (Protected with Layout) */}
              <Route path="/cdc" element={<MainLayout />}>
                <Route index element={<Navigate to="/cdc/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardHome />} />
                <Route path="create-job-notification" element={<CreateJobNotification />} />
                <Route path="job-notifications" element={<ViewJobNotifications />} />
                <Route path="job-notifications/:id" element={<JobNotificationDetail />} />
                <Route path="edit-job-notification/:id" element={<CreateJobNotification />} />
              </Route>

              {/* 404 Not Found */}
              <Route path="*" element={<NotFound />} />
            </Routes>

          </ThemeContextProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
