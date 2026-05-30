import { Routes, Route, useParams, Navigate } from "react-router-dom";

import DashboardHome from "./DashboardHome";
// import Analytics from "./Analytics";
import CreateJobNotification from "./CreateJobNotification";
import ViewJobNotifications from "./ViewJobNotifications";
import JobNotificationDetail from "./JobNotificationDetail";
import NotFound from "./NotFound";
// import AlumniTalksPublic from "../alumni/AlumniTalksPublic";
// import Reports from "../Reports";
import MeetingInfo from "./MeetingInfo";
import TrainingAndLearning from "./TrainingAndLearning";
import Profile from "./Profile";

function EditJobNotificationRoute() {
  const { id } = useParams();
  return <CreateJobNotification key={id || 'edit-job'} />;
}

export default function CdcRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="jobs" replace />} />
      {/* [ON-HOLD] Dashboard Route */}
      {/* <Route path="dashboard" element={<DashboardHome />} /> */}
      <Route path="create-job" element={<CreateJobNotification />} />
      <Route path="edit-job-notification/:id" element={<EditJobNotificationRoute />} />
      <Route path="jobs" element={<ViewJobNotifications />} />
      <Route path="jobs/:id" element={<JobNotificationDetail />} />
      <Route path="profile" element={<Profile />} />
      <Route path="meeting-info" element={<MeetingInfo />} />
      <Route path="training-learning" element={<TrainingAndLearning />} />
      
      {/* [ON-HOLD] Other CDC Routes */}
      {/* <Route path="analytics" element={<Analytics />} /> */}
      {/* <Route path="alumni-talks" element={<AlumniTalksPublic />} /> */}
      {/* <Route path="reports" element={<Reports />} /> */}

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
