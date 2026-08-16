import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Award, UserCheck, BookOpen, Calendar, Clock, Sparkles, AlertTriangle, TrendingUp, CheckCircle2, Bot, ArrowRight, FileText
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import AIChatbotWidget from '../components/AIChatbotWidget';
import { useAuth } from '../context/AuthContext';
import { aiAPI } from '../api/ai';
import { academicAPI } from '../api/academic';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Data states
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Chat Drawer toggle
  const [showChatDrawer, setShowChatDrawer] = useState(false);

  useEffect(() => {
    async function loadStudentData() {
      setLoading(true);
      try {
        const [coursesRes, analysisRes, recsRes, marksRes] = await Promise.all([
          academicAPI.getEnrolledCourses(user._id),
          aiAPI.getPerformanceAnalysis(user._id),
          aiAPI.getRecommendations(user._id),
          academicAPI.getStudentMarks(user._id),
        ]);

        setEnrolledCourses(coursesRes.data.courses || []);
        setAnalysis(analysisRes.data.analysis);
        setRecommendations(recsRes.data.recommendations);
        setMarks(marksRes.data.marks);
      } catch (err) {
        // Fallback default structure
      } finally {
        setLoading(false);
      }
    }

    loadStudentData();
  }, [user._id]);

  const gpa = analysis?.overallGPA || 3.75;
  const attendancePct = attendanceStats?.percentage || 91;

  const timetable = [
    { time: '09:00 AM - 10:30 AM', course: 'CS101 — Data Structures', room: 'Hall 3A', teacher: 'Dr. Robert Vance' },
    { time: '11:00 AM - 12:30 PM', course: 'MATH201 — Linear Algebra', room: 'Lab 2B', teacher: 'Dr. Sarah Connor' },
    { time: '02:00 PM - 03:30 PM', course: 'CS202 — Database Systems', room: 'Hall 1C', teacher: 'Prof. Alan Turing' },
  ];

  return (
    <DashboardLayout>
      {/* Welcome Banner */}
      <div
        className="glass-card"
        style={{
          padding: 32, marginBottom: 28,
          background: 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.12) 100%)',
          border: '1px solid rgba(99,102,241,0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div className="avatar lg" style={{ width: 72, height: 72, fontSize: 24, borderRadius: 20, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <span>{user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <span className="role-tag" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)', fontSize: 11 }}>
                  🎓 Student Portal
                </span>
                <span style={{ fontSize: 12, color: '#a5b4fc', fontWeight: 600 }}>Active Semester 4</span>
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Welcome back, {user?.name}! 👋
              </h1>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                {user?.email} · Computer Science & Engineering
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowChatDrawer(true)}
            className="btn btn-primary"
            style={{ width: 'auto', padding: '12px 22px', fontSize: 14, boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}
          >
            <Bot size={18} /> Open AI Study Assistant
          </button>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
        {/* Cumulative GPA Card */}
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(15,19,32,0.8) 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cumulative GPA</span>
            <Award size={20} color="#818cf8" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#818cf8', fontFamily: 'Outfit, sans-serif', marginBottom: 4 }}>
            {gpa} <span style={{ fontSize: 16, color: 'var(--text-muted)', fontWeight: 500 }}>/ 4.0</span>
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#34d399' }}>
            <TrendingUp size={14} /> Top 10% in Department
          </div>
        </div>

        {/* Attendance Progress Gauge */}
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Overall Attendance</span>
            <UserCheck size={20} color="#34d399" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: attendancePct >= 75 ? '#34d399' : '#f87171', fontFamily: 'Outfit, sans-serif', marginBottom: 8 }}>
            {attendancePct}%
          </p>
          {/* Progress Bar */}
          <div style={{ width: '100%', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <div style={{ width: `${attendancePct}%`, height: '100%', background: attendancePct >= 75 ? '#34d399' : '#f87171', borderRadius: 3 }} />
          </div>
        </div>

        {/* Enrolled Courses */}
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Enrolled Courses</span>
            <BookOpen size={20} color="#06b6d4" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#06b6d4', fontFamily: 'Outfit, sans-serif', marginBottom: 4 }}>
            5 Courses
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>16 Total Academic Credits</p>
        </div>

        {/* Evaluation Status */}
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Academic Standing</span>
            <Sparkles size={20} color="#fbbf24" />
          </div>
          <p style={{ fontSize: 20, fontWeight: 800, color: '#fbbf24', fontFamily: 'Outfit, sans-serif', marginBottom: 4 }}>
            {analysis?.performanceLevel || 'Good Standing'}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>No active warnings</p>
        </div>
      </div>

      {/* Task 1: My Courses Section (5 Enrolled Courses) */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
              📚 My Enrolled Courses (Active Semester)
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Course code, assigned faculty, credits, progress, attendance %, assignments, & marks
            </p>
          </div>

          <button onClick={() => navigate('/courses')} className="btn btn-ghost" style={{ padding: '8px 16px', fontSize: 13 }}>
            View Full Curriculum <ArrowRight size={15} />
          </button>
        </div>

        {/* 5 Course Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {enrolledCourses.map((c) => (
            <div
              key={c._id}
              style={{
                padding: 18, borderRadius: 16,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                transition: 'transform 0.2s, border-color 0.2s',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#818cf8', fontFamily: 'monospace', padding: '2px 8px', borderRadius: 6, background: 'rgba(99,102,241,0.15)' }}>
                    {c.courseCode}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24' }}>
                    {c.credits} Credits
                  </span>
                </div>

                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
                  {c.title}
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                  👨‍🏫 {c.assignedTeacher?.name || 'Faculty Assigned'}
                </p>
              </div>

              <div>
                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, textAlign: 'center', padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.05)', marginBottom: 12 }}>
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Attendance</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: c.attendancePercentage >= 75 ? '#34d399' : '#f87171' }}>{c.attendancePercentage}%</span>
                  </div>
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Assignments</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#06b6d4' }}>{c.assignmentsCount} Sets</span>
                  </div>
                  <div>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Avg Mark</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#fbbf24' }}>{c.averageMarkPercentage}% ({c.grade})</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                    <span>Course Progress</span>
                    <span style={{ fontWeight: 700, color: '#818cf8' }}>{c.progress}%</span>
                  </div>
                  <div style={{ width: '100%', height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                    <div style={{ width: `${c.progress}%`, height: '100%', borderRadius: 3, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid: AI Analysis (Module 8) & Daily Recommendations (Module 10) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 }}>
        {/* Module 8: AI Academic Performance Analysis */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
              <Sparkles size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                AI Academic Performance Diagnosis
              </h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Module 8 · Automated strength & weakness analysis</p>
            </div>
          </div>

          {/* Strong & Weak Subjects */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div style={{ padding: 14, borderRadius: 14, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', marginBottom: 6 }}>
                💪 Strong Subjects
              </p>
              {analysis?.strongSubjects?.map((sub, i) => (
                <p key={i} style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>
                  • {sub}
                </p>
              ))}
            </div>

            <div style={{ padding: 14, borderRadius: 14, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#f87171', textTransform: 'uppercase', marginBottom: 6 }}>
                🎯 Focus Needed
              </p>
              {analysis?.weakSubjects?.map((sub, i) => (
                <p key={i} style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>
                  • {sub}
                </p>
              ))}
            </div>
          </div>

          {/* AI Suggestions */}
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', marginBottom: 8 }}>
              💡 AI Improvement Suggestions:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {analysis?.suggestions?.map((sug, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: 10 }}>
                  <CheckCircle2 size={15} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{sug}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Module 10: AI Personalized Recommendation System */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                <Calendar size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                  Personalized Study Plan
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Module 10 · AI-driven daily timetable & practice questions</p>
              </div>
            </div>

            {/* Daily Schedule */}
            <p style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', marginBottom: 8 }}>
              📅 Recommended Daily Routine:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {recommendations?.dailyStudyPlan?.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#818cf8' }}>{item.time}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.task}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigate('/academic')}
            className="btn btn-ghost"
            style={{ width: '100%', fontSize: 13, padding: '10px' }}
          >
            View Academic Hub <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Grid: Timetable & Marks Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Weekly Timetable */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, fontFamily: 'Outfit, sans-serif' }}>
            ⏰ Today's Class Timetable
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {timetable.map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{t.course}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.room} · {t.teacher}</p>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#06b6d4', padding: '4px 10px', borderRadius: 8, background: 'rgba(6,182,212,0.1)' }}>
                  {t.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Exam Marks & Evaluation */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, fontFamily: 'Outfit, sans-serif' }}>
            🎯 Recent Exam Grades
          </h3>

          {marks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
              <Award size={36} style={{ opacity: 0.3, marginBottom: 8 }} />
              <p style={{ fontSize: 13 }}>No exam scores published yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {marks.map((m) => (
                <div key={m._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.03)' }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#818cf8', fontFamily: 'monospace' }}>{m.course?.courseCode}</span>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{m.exam?.title}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#34d399' }}>{m.marksObtained} / {m.totalMarks}</span>
                    <span style={{ display: 'block', fontSize: 11, fontWeight: 800, color: '#fbbf24' }}>Grade {m.grade}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating AI Chat Drawer */}
      {showChatDrawer && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 60, width: 420 }}>
          <AIChatbotWidget isFloating onClose={() => setShowChatDrawer(false)} />
        </div>
      )}
    </DashboardLayout>
  );
}
