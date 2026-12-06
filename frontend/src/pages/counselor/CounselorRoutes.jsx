import { Routes, Route } from "react-router-dom";
import CounselorDashboard from "./Dashboard";
import CounselorStudents from "./Students";
import CounselorStudentDetail from "./StudentDetail";
import CounselorApplications from "./Applications";
import CounselorApplicationDetail from "./ApplicationDetail";
import CounselorAnalytics from "./Analytics";
import CounselorCalendar from "./Calendar";
import AllDrives from "./AllDrives";
import Approvals from "./Approvals";
import Onboarding from "./Onboarding";
import Profile from "./Profile";
import MeetingInfo from "../students/MeetingInfo";
import TrainingAndLearning from "../students/TrainingAndLearning";
import NotFound from "../NotFound";
import { Navigate } from "react-router-dom";

function CounselorRoutes() {
  return (
    <Routes>
      <Route index element={<AllDrives />} />
      <Route path="onboarding" element={<Onboarding />} />
      <Route path="dashboard" element={<Navigate to="/counselor/approvals" replace />} />
      <Route path="meeting-info" element={<MeetingInfo />} />
      <Route path="training-learning" element={<TrainingAndLearning />} />
      <Route path="students" element={<CounselorStudents />} />
      <Route path="students/:studentKey" element={<CounselorStudentDetail />} />
      <Route path="applications" element={<CounselorApplications />} />
      <Route path="applications/:studentKey" element={<CounselorApplicationDetail />} />
      <Route path="approvals" element={<Approvals />} />
      <Route path="profile" element={<Profile />} />

      {/* Kept on hold for sidebar simplicity */}
      {/* <Route path="calendar" element={<CounselorCalendar />} /> */}
      {/* <Route path="analytics" element={<CounselorAnalytics />} /> */}

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default CounselorRoutes;
