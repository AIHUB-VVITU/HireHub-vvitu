import { Routes, Route, Navigate } from "react-router-dom";

import DashboardHome from "./dashboard/DashboardHome";
import ActiveDrives from "./dashboard/ActiveDrives";
import StudentOnboarding from "./onboarding/StudentOnboarding";
import ProfileView from "./profile/ProfileView";
import MyApplications from "./applications/MyApplications";
import DriveDetail from "../DriveDetail";
import ApplicationDetail from "../ApplicationDetail";
import MeetingInfo from "./MeetingInfo";
import TrainingAndLearning from "./TrainingAndLearning";

export default function StudentRoutes() {
  return (
    <Routes>
      <Route path="onboarding" element={<StudentOnboarding />} />
      <Route index element={<Navigate to="drives" replace />} />
      <Route path="drives" element={<ActiveDrives />} />
      <Route path="drives/:id" element={<DriveDetail />} />
      <Route path="profile" element={<ProfileView />} />
      <Route path="applications" element={<MyApplications />} />
      <Route path="applications/:id" element={<ApplicationDetail />} />
      <Route path="meeting-info" element={<MeetingInfo />} />
      <Route path="training-learning" element={<TrainingAndLearning />} />
    </Routes>
  );
}
