import { Routes, Route } from "react-router-dom";

import DashboardHome from "./DashboardHome";
import CreateJobNotification from "./CreateJobNotification";
import ViewJobNotifications from "./ViewJobNotifications";
import JobNotificationDetail from "./JobNotificationDetail";
import NotFound from "./NotFound";

export default function CdcRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardHome />} />
      <Route path="create-job" element={<CreateJobNotification />} />
      <Route path="edit-job-notification/:id" element={<CreateJobNotification />} />
      <Route path="jobs" element={<ViewJobNotifications />} />
      <Route path="jobs/:id" element={<JobNotificationDetail />} />

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
