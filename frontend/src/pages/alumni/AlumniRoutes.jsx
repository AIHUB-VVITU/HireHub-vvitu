import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import Posts from './Posts';
import AlumniTalksPublic from './AlumniTalksPublic';
import AlumniMyPosts from './AlumniMyPosts';
import AlumniAnalytics from './AlumniAnalytics';
import AlumniProfile from './AlumniProfile';
import Reports from '../Reports';

const AlumniRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="posts" element={<Posts />} />
      <Route path="my-posts" element={<AlumniMyPosts />} />
      <Route path="analytics" element={<AlumniAnalytics />} />
      <Route path="profile" element={<AlumniProfile />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="reports" element={<Reports />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
};

export default AlumniRoutes;
