import { Routes, Route } from "react-router-dom";

import DashboardHome from "./DashboardHome";
import Statistics from "./Statistics";
import PendingApprovals from "./PendingApprovals";
import NotFound from "./NotFound";
import AlumniTalksPublic from "../alumni/AlumniTalksPublic";

export default function DirectorRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardHome />} />
      <Route path="statistics" element={<Statistics />} />
      <Route path="pending-approvals" element={<PendingApprovals />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
