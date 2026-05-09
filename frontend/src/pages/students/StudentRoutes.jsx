import { Routes, Route } from "react-router-dom";

import DashboardHome from "./dashboard/DashboardHome";
import ActiveDrives from "./dashboard/ActiveDrives";
import ProfileView from "./profile/ProfileView";
import MyApplications from "./applications/MyApplications";
import CalendarView from "./calendar/CalendarView";
import AnalyticsPage from "../Analytics";
import ApplicationDetail from "../ApplicationDetail";
import DriveDetail from "../DriveDetail";
import AlumniTalksPublic from "../alumni/AlumniTalksPublic";
import Reports from "../Reports";

export default function StudentRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardHome />} />
      <Route path="drives" element={<ActiveDrives />} />
      <Route path="drives/:id" element={<DriveDetail />} />
      <Route path="profile" element={<ProfileView />} />
      <Route path="applications" element={<MyApplications />} />
      <Route path="applications/:id" element={<ApplicationDetail />} />
      <Route path="calendar" element={<CalendarView />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="reports" element={<Reports />} />
    </Routes>
  );
}
