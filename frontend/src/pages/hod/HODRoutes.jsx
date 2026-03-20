import { Routes, Route } from 'react-router-dom';
import Dashboard from './Dashboard';
import Students from './Students';
import Analytics from './Analytics';
import Calendar from './Calendar';
import NotFound from '../NotFound';
import AlumniTalksPublic from '../alumni/AlumniTalksPublic';

export default function HodRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="students" element={<Students />} />
      <Route path="analytics" element={<Analytics />} />
      <Route path="calendar" element={<Calendar />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />

      {/* fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
