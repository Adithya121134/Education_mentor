import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { PublicRoute, ProtectedRoute, RoleRoute } from './routes/Guards';

// Pages
import LoginPage          from './pages/LoginPage';
import RegisterPage       from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage  from './pages/ResetPasswordPage';
import DashboardPage      from './pages/DashboardPage';
import ProfilePage        from './pages/ProfilePage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import AdminUsersPage     from './pages/AdminUsersPage';
import StudentsPage       from './pages/StudentsPage';
import StudentProfilePage from './pages/StudentProfilePage';
import TeachersPage       from './pages/TeachersPage';
import TeacherProfilePage from './pages/TeacherProfilePage';
import CoursesPage        from './pages/CoursesPage';
import CourseDetailPage   from './pages/CourseDetailPage';
import AcademicPage       from './pages/AcademicPage';
import ReportsPage        from './pages/ReportsPage';
import ChatbotPage        from './pages/ChatbotPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1d2e',
              color: '#f1f5f9',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: '12px',
              fontSize: '14px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#0f1320' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#0f1320' },
            },
          }}
        />

        <Routes>
          {/* ── Public Routes (redirect to dashboard if already logged in) ── */}
          <Route path="/login"           element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register"        element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
          <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

          {/* ── Protected Routes (all authenticated users) ── */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/academic"  element={<ProtectedRoute><AcademicPage /></ProtectedRoute>} />
          <Route path="/chatbot"   element={<ProtectedRoute><ChatbotPage /></ProtectedRoute>} />
          <Route path="/reports"   element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
          <Route path="/students"  element={<ProtectedRoute><StudentsPage /></ProtectedRoute>} />
          <Route path="/students/:id" element={<ProtectedRoute><StudentProfilePage /></ProtectedRoute>} />
          <Route path="/teachers"  element={<ProtectedRoute><TeachersPage /></ProtectedRoute>} />
          <Route path="/teachers/:id" element={<ProtectedRoute><TeacherProfilePage /></ProtectedRoute>} />
          <Route path="/courses"   element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
          <Route path="/courses/:id" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
          <Route path="/profile"   element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/profile/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />

          {/* ── Admin-Only Routes ── */}
          <Route
            path="/admin/users"
            element={
              <RoleRoute roles={['admin']}>
                <AdminUsersPage />
              </RoleRoute>
            }
          />

          {/* ── Redirects ── */}
          <Route path="/"   element={<Navigate to="/dashboard" replace />} />
          <Route path="*"   element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
