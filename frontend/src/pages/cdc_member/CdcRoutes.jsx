import { Routes, Route, useParams } from "react-router-dom";

import DashboardHome from "./DashboardHome";
import Analytics from "./Analytics";
import CreateJobNotification from "./CreateJobNotification";
import ViewJobNotifications from "./ViewJobNotifications";
import JobNotificationDetail from "./JobNotificationDetail";
import NotFound from "./NotFound";
import AlumniTalksPublic from "../alumni/AlumniTalksPublic";
import Reports from "../Reports";

function EditJobNotificationRoute() {
  const { id } = useParams();
  return <CreateJobNotification key={id || 'edit-job'} />;
}

export default function CdcRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardHome />} />
      <Route path="create-job" element={<CreateJobNotification />} />
      <Route path="edit-job-notification/:id" element={<EditJobNotificationRoute />} />
      <Route path="jobs" element={<ViewJobNotifications />} />
      <Route path="analytics" element={<Analytics />} />
      <Route path="jobs/:id" element={<JobNotificationDetail />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="reports" element={<Reports />} />

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
