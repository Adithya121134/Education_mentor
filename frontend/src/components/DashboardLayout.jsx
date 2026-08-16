import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, KeyRound, Users, LogOut, Menu, X, GraduationCap, Bell, Briefcase, BookOpen, Award, Bot, BarChart3
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import NotificationPanel from './NotificationPanel';

const ROLE_COLORS = {
  admin:   { bg: 'rgba(239,68,68,0.15)',   color: '#f87171' },
  teacher: { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24' },
  student: { bg: 'rgba(16,185,129,0.15)', color: '#34d399' },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function DashboardLayout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/academic',  icon: <Award size={18} />,           label: 'Academic Hub' },
    { to: '/chatbot',   icon: <Bot size={18} />,             label: 'AI Study Assistant' },
    { to: '/reports',   icon: <BarChart3 size={18} />,       label: 'Reports & Analytics' },
    { to: '/students',  icon: <GraduationCap size={18} />,    label: 'Students' },
    { to: '/teachers',  icon: <Briefcase size={18} />,        label: 'Faculty / Teachers' },
    { to: '/courses',   icon: <BookOpen size={18} />,         label: 'Courses & Hub' },
    { to: '/profile',   icon: <User size={18} />,            label: 'My Profile' },
    { to: '/profile/change-password', icon: <KeyRound size={18} />, label: 'Change Password' },
    ...(isAdmin ? [{ to: '/admin/users', icon: <Users size={18} />, label: 'Manage Users' }] : []),
  ];

  const roleStyle = ROLE_COLORS[user?.role] || ROLE_COLORS.student;

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, paddingLeft: 4 }}>
        <GraduationCap size={24} color="#6366f1" />
        <span className="logo-text" style={{ fontSize: 20 }}>EduMentor</span>
      </div>

      {/* User Info */}
      <div style={{
        background: 'rgba(99,102,241,0.06)',
        border: '1px solid rgba(99,102,241,0.1)',
        borderRadius: 14,
        padding: '14px',
        marginBottom: 24,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="avatar" style={{ borderRadius: 12 }}>
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} />
              : <span>{getInitials(user?.name)}</span>
            }
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', truncate: true, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {user?.name}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {user?.email}
            </p>
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <span
            className="role-tag"
            style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.color}30`, fontSize: 11 }}
          >
            {user?.role === 'admin' && '⚙️ '}
            {user?.role === 'teacher' && '👨‍🏫 '}
            {user?.role === 'student' && '🎓 '}
            {user?.role}
          </span>
        </div>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1 }}>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase', paddingLeft: 14, marginBottom: 8 }}>
          Navigation
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setMobileSidebarOpen(false)}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16, marginTop: 16 }}>
        <button className="nav-item" onClick={handleLogout} style={{ color: '#f87171' }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="dashboard-layout">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 40, display: 'flex' }}
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} />
          <aside
            className="sidebar animate-slide-left"
            style={{ position: 'relative', zIndex: 41 }}
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </aside>
          <button
            style={{
              position: 'absolute', top: 16, right: 16, zIndex: 42,
              background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8,
              padding: 8, cursor: 'pointer', color: 'white',
            }}
            onClick={() => setMobileSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="main-content">
        {/* Header Bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          marginBottom: 20, gap: 16,
        }}>
          <NotificationPanel />
        </div>

        {/* Mobile Top Bar */}
        <div style={{
          display: 'none', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 24,
          '@media (max-width: 768px)': { display: 'flex' },
        }}>
          <button
            id="btn-mobile-menu"
            style={{
              background: 'none', border: 'none', color: 'var(--text-primary)',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
            }}
            onClick={() => setMobileSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <span className="logo-text" style={{ fontSize: 18 }}>EduMentor AI</span>
          <NotificationPanel />
        </div>

        <div className="animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
