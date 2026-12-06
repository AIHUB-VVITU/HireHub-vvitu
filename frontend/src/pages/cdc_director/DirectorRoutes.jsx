import { Routes, Route, useParams } from "react-router-dom";

import DashboardHome from "./DashboardHome";
import Statistics from "./Statistics";
import ManageStudents from "./ManageStudents";
import ManageStaff from "./ManageStaff";
import PendingApprovals from "./PendingApprovals";
import MeetingApprovals from "./MeetingInfo";
import CreateJobNotification from "../cdc_member/CreateJobNotification";
import ViewJobNotifications from "../cdc_member/ViewJobNotifications";
import Profile from "./Profile";
import NotFound from "./NotFound";
import AlumniTalksPublic from "../alumni/AlumniTalksPublic";
import Reports from "../Reports";

function EditDriveRoute() {
  const { id } = useParams();
  return <CreateJobNotification key={id || "edit-drive"} />;
}

export default function DirectorRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardHome />} />
        <Route path="drives" element={<ViewJobNotifications />} />
        <Route path="create-job" element={<CreateJobNotification />} />
        <Route path="edit-job-notification/:id" element={<EditDriveRoute />} />
      <Route path="manage-students" element={<ManageStudents />} />
      <Route path="manage-staff" element={<ManageStaff />} />
      <Route path="profile" element={<Profile />} />
      <Route path="statistics" element={<Statistics />} />
      <Route path="pending-approvals" element={<PendingApprovals />} />
      <Route path="meeting-approvals" element={<MeetingApprovals />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="reports" element={<Reports />} />

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
