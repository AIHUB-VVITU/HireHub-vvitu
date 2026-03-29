import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import ChildProfile from './ChildProfile';
import Applications from './Applications';
import CollegeAnalytics from './CollegeAnalytics';
import Calendar from './Calendar';
import Notifications from './Notifications';
import AlumniTalksPublic from '../alumni/AlumniTalksPublic';

export default function ParentRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/parent/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/child-profile" element={<ChildProfile />} />
      <Route path="/applications" element={<Applications />} />
      <Route path="/calendar" element={<Calendar />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/analytics" element={<CollegeAnalytics />} />
      <Route path="/alumni-talks" element={<AlumniTalksPublic />} />
      <Route path="*" element={<Navigate to="/parent/dashboard" replace />} />
    </Routes>
  );
}
