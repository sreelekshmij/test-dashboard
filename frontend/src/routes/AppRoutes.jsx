import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import OverviewPage from '../pages/OverviewPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<OverviewPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
