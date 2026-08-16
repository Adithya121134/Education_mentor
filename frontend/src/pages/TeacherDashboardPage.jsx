import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, BookOpen, UserCheck, FileText, Award, Megaphone, Plus, ArrowRight, CheckCircle2, RefreshCw, Eye
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import AttendanceModal from '../components/AttendanceModal';
import AssignmentModal from '../components/AssignmentModal';
import ExamModal from '../components/ExamModal';
import { useAuth } from '../context/AuthContext';
import { courseAPI } from '../api/courses';
import { academicAPI } from '../api/academic';
import { notificationAPI } from '../api/notifications';

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Data states
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({ totalCourses: 0, totalStudents: 48, pendingGrading: 3, passRate: 94 });

  // Modals
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);

  // Broadcast Notification modal
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceMessage, setAnnounceMessage] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  useEffect(() => {
    courseAPI.getAll({ limit: 100, status: 'active' })
      .then(({ data }) => {
        setCourses(data.courses);
        setStats((prev) => ({ ...prev, totalCourses: data.total }));
      })
      .catch(() => setCourses([]));
  }, []);

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    if (!announceTitle || !announceMessage) {
      toast.error('Title and message required.');
      return;
    }

    setIsBroadcasting(true);
    try {
      await notificationAPI.send({
        title: announceTitle,
        message: announceMessage,
        type: 'announcement',
        targetRole: 'student',
      });
      toast.success('Course announcement broadcasted! 📢');
      setShowAnnounceModal(false);
      setAnnounceTitle('');
      setAnnounceMessage('');
    } catch (err) {
      toast.error('Broadcast failed.');
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Welcome Banner */}
      <div
        className="glass-card"
        style={{
          padding: 32, marginBottom: 28,
          background: 'linear-gradient(135deg, rgba(245,158,11,0.18) 0%, rgba(217,119,6,0.1) 100%)',
          border: '1px solid rgba(245,158,11,0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div className="avatar lg" style={{ width: 72, height: 72, fontSize: 24, borderRadius: 20, background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              <span>{user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <span className="role-tag" style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)', fontSize: 11 }}>
                  👨‍🏫 Faculty Portal
                </span>
                <span style={{ fontSize: 12, color: '#fbbf24', fontWeight: 600 }}>Active Instructor</span>
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Welcome, {user?.name}! 👋
              </h1>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                {user?.email} · Manage assigned courses, student evaluations, & attendance
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAnnounceModal(true)}
            className="btn btn-primary"
            style={{ width: 'auto', padding: '12px 22px', fontSize: 14, background: '#f59e0b', borderColor: '#d97706' }}
          >
            <Megaphone size={18} /> Post Course Announcement
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Courses Taught</span>
            <BookOpen size={20} color="#fbbf24" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#fbbf24', fontFamily: 'Outfit, sans-serif' }}>
            {courses.length}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Active curriculum</p>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Enrolled Students</span>
            <Users size={20} color="#34d399" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#34d399', fontFamily: 'Outfit, sans-serif' }}>
            {stats.totalStudents}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Across all sections</p>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pending Submissions</span>
            <FileText size={20} color="#818cf8" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#818cf8', fontFamily: 'Outfit, sans-serif' }}>
            {stats.pendingGrading}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Requires grading</p>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Average Pass Rate</span>
            <Award size={20} color="#06b6d4" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#06b6d4', fontFamily: 'Outfit, sans-serif' }}>
            {stats.passRate}%
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Institutional threshold 70%</p>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="glass-card" style={{ padding: 28, marginBottom: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18, fontFamily: 'Outfit, sans-serif' }}>
          🚀 Quick Faculty Actions
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
          <button
            onClick={() => setIsAttendanceModalOpen(true)}
            className="btn btn-ghost"
            style={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', border: '1px solid rgba(16,185,129,0.2)', background: 'rgba(16,185,129,0.06)' }}
          >
            <UserCheck size={24} color="#34d399" style={{ marginBottom: 8 }} />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Mark Attendance</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Daily register input</span>
          </button>

          <button
            onClick={() => setIsAssignmentModalOpen(true)}
            className="btn btn-ghost"
            style={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', border: '1px solid rgba(99,102,241,0.2)', background: 'rgba(99,102,241,0.06)' }}
          >
            <FileText size={24} color="#818cf8" style={{ marginBottom: 8 }} />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Upload Assignment</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Set deadlines & tasks</span>
          </button>

          <button
            onClick={() => setIsExamModalOpen(true)}
            className="btn btn-ghost"
            style={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.06)' }}
          >
            <Award size={24} color="#fbbf24" style={{ marginBottom: 8 }} />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Schedule Exam</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Setup midterms & quizzes</span>
          </button>

          <button
            onClick={() => navigate('/academic')}
            className="btn btn-ghost"
            style={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', border: '1px solid rgba(6,182,212,0.2)', background: 'rgba(6,182,212,0.06)' }}
          >
            <Eye size={24} color="#06b6d4" style={{ marginBottom: 8 }} />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Academic Hub</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Full evaluation manager</span>
          </button>
        </div>
      </div>

      {/* Courses List */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
            📚 Assigned Courses
          </h3>
          <button onClick={() => navigate('/courses')} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: 13 }}>
            View All Courses <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {courses.map((c) => (
            <div key={c._id} style={{ padding: 18, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24', fontFamily: 'monospace' }}>{c.courseCode}</span>
              <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0 8px' }}>{c.title}</h4>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>{c.department} · Semester {c.semester}</p>
              <button onClick={() => navigate(`/courses/${c._id}`)} className="btn btn-ghost" style={{ width: '100%', padding: '8px', fontSize: 12 }}>
                Open Course Manager
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <AttendanceModal isOpen={isAttendanceModalOpen} onClose={() => setIsAttendanceModalOpen(false)} />
      <AssignmentModal isOpen={isAssignmentModalOpen} onClose={() => setIsAssignmentModalOpen(false)} />
      <ExamModal isOpen={isExamModalOpen} onClose={() => setIsExamModalOpen(false)} />

      {/* Broadcast Announcement Modal */}
      {showAnnounceModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="glass-card animate-fade-in-scale" style={{ width: '100%', maxWidth: 500, padding: 24, borderRadius: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Post Course Announcement</h3>
            <form onSubmit={handleSendAnnouncement}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input type="text" placeholder="e.g. Midterm Date Changed" className="form-input" value={announceTitle} onChange={(e) => setAnnounceTitle(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Message *</label>
                <textarea rows={3} placeholder="Broadcast announcement text..." className="form-input" value={announceMessage} onChange={(e) => setAnnounceMessage(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button type="button" onClick={() => setShowAnnounceModal(false)} className="btn btn-ghost" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={isBroadcasting}>
                  {isBroadcasting ? 'Broadcasting...' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
