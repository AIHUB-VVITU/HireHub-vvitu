import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import Posts from './Posts';
import AlumniTalksPublic from './AlumniTalksPublic';

const AlumniRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="posts" element={<Posts />} />
      <Route path="my-posts" element={<Posts />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
};

export default AlumniRoutes;
