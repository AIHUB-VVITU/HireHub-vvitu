import { Routes, Route } from "react-router-dom";
import CounselorDashboard from "./Dashboard";
import CounselorStudents from "./Students";
import CounselorApplications from "./Applications";
import CounselorAnalytics from "./Analytics";
import CounselorCalendar from "./Calendar";
import NotFound from "../NotFound";
import AlumniTalksPublic from "../alumni/AlumniTalksPublic";
import Reports from "../Reports";

function CounselorRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<CounselorDashboard />} />
      <Route path="students" element={<CounselorStudents />} />
      <Route path="applications" element={<CounselorApplications />} />
      <Route path="analytics" element={<CounselorAnalytics />} />
      <Route path="calendar" element={<CounselorCalendar />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="reports" element={<Reports />} />

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default CounselorRoutes;
