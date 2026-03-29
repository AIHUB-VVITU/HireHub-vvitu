import { Routes, Route } from "react-router-dom";

import DashboardHome from "./dashboard/DashboardHome";
import ActiveDrives from "./dashboard/ActiveDrives";
import ProfileView from "./profile/ProfileView";
import MyApplications from "./applications/MyApplications";
import DocumentLibrary from "./documents/DocumentLibrary";
import CalendarView from "./calendar/CalendarView";
import NotificationCenter from "./notifications/NotificationCenter";
import AnalyticsPage from "../Analytics";
import SupportDirectory from "../SupportDirectory";
import ApplicationDetail from "../ApplicationDetail";
import DriveDetail from "../DriveDetail";
import AlumniTalksPublic from "../alumni/AlumniTalksPublic";

export default function StudentRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardHome />} />
      <Route path="drives" element={<ActiveDrives />} />
      <Route path="drives/:id" element={<DriveDetail />} />
      <Route path="profile" element={<ProfileView />} />
      <Route path="applications" element={<MyApplications />} />
      <Route path="applications/:id" element={<ApplicationDetail />} />
      <Route path="documents" element={<DocumentLibrary />} />
      <Route path="calendar" element={<CalendarView />} />
      <Route path="notifications" element={<NotificationCenter />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="support" element={<SupportDirectory />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
    </Routes>
  );
}
