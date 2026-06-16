import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import ChildProfile from './ChildProfile';
import Applications from './Applications';
import CollegeAnalytics from './CollegeAnalytics';
import Calendar from './Calendar';
import AlumniTalksPublic from '../alumni/AlumniTalksPublic';
import Reports from '../Reports';

export default function ParentRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="child-profile" element={<ChildProfile />} />
      <Route path="childProfile" element={<Navigate to="/parent/child-profile" replace />} />
      <Route path="applications" element={<Applications />} />
      <Route path="calendar" element={<Calendar />} />
      <Route path="analytics" element={<CollegeAnalytics />} />
      <Route path="alumni-talks" element={<AlumniTalksPublic audience="parent" />} />
      <Route path="reports" element={<Reports />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}
