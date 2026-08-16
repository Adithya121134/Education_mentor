import React from 'react';
import { useAuth } from '../context/AuthContext';
import StudentDashboardPage from './StudentDashboardPage';
import TeacherDashboardPage from './TeacherDashboardPage';
import AdminDashboardPage   from './AdminDashboardPage';

export default function DashboardPage() {
  const { user } = useAuth();

  if (user?.role === 'teacher') {
    return <TeacherDashboardPage />;
  }

  if (user?.role === 'admin') {
    return <AdminDashboardPage />;
  }

  // Default to Student Dashboard
  return <StudentDashboardPage />;
}
