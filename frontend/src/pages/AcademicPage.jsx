import React, { useState, useEffect } from 'react';
import {
  UserCheck, FileText, Award, Layers, Plus, Calendar, CheckCircle2, Clock, Eye, Edit2, Upload, ExternalLink, Shield, BookOpen, Search, Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import AttendanceModal from '../components/AttendanceModal';
import AssignmentModal from '../components/AssignmentModal';
import ExamModal from '../components/ExamModal';
import MarksEntryModal from '../components/MarksEntryModal';
import { academicAPI, EXAM_TYPES } from '../api/academic';
import { courseAPI } from '../api/courses';
import { useAuth } from '../context/AuthContext';

const GRADE_COLORS = {
  'A+': { color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  'A':  { color: '#34d399', bg: 'rgba(52,211,153,0.15)' },
  'B':  { color: '#6366f1', bg: 'rgba(99,102,241,0.15)' },
  'C':  { color: '#fbbf24', bg: 'rgba(245,158,11,0.15)' },
  'D':  { color: '#06b6d4', bg: 'rgba(6,182,212,0.15)' },
  'F':  { color: '#f87171', bg: 'rgba(239,68,68,0.15)' },
};

export default function AcademicPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'assignments' | 'exams' | 'reports'

  // Data states
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');

  // Active Modals
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [activeMarksExamId, setActiveMarksExamId] = useState(null);

  // Submissions Modal
  const [viewingAssignment, setViewingAssignment] = useState(null);
  const [submissionsList, setSubmissionsList] = useState([]);

  // Student submission dialog
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [studentSubText, setStudentSubText] = useState('');
  const [studentSubUrl, setStudentSubUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Grading state
  const [gradingSubId, setGradingSubId] = useState(null);
  const [gradeMarks, setGradeMarks] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  // Initial Data Fetch
  useEffect(() => {
    courseAPI.getAll({ limit: 100, status: 'active' })
      .then(({ data }) => setCourses(data.courses))
      .catch(() => setCourses([]));
  }, []);

  const fetchAssignments = async () => {
    try {
      const params = {};
      if (selectedCourseFilter !== 'all') params.courseId = selectedCourseFilter;
      const { data } = await academicAPI.getAssignments(params);
      setAssignments(data.assignments);
    } catch (err) {
      setAssignments([]);
    }
  };

  const fetchExams = async () => {
    try {
      const params = {};
      if (selectedCourseFilter !== 'all') params.courseId = selectedCourseFilter;
      const { data } = await academicAPI.getExams(params);
      setExams(data.exams);
    } catch (err) {
      setExams([]);
    }
  };

  useEffect(() => {
    if (activeTab === 'assignments') fetchAssignments();
    if (activeTab === 'exams') fetchExams();
  }, [activeTab, selectedCourseFilter]);

  // Create Assignment Handler
  const handleSaveAssignment = async (formData) => {
    try {
      await academicAPI.createAssignment(formData);
      toast.success('Assignment created! 📝');
      setIsAssignmentModalOpen(false);
      fetchAssignments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create assignment.');
    }
  };

  // Schedule Exam Handler
  const handleSaveExam = async (formData) => {
    try {
      await academicAPI.createExam(formData);
      toast.success('Exam scheduled! 🎯');
      setIsExamModalOpen(false);
      fetchExams();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule exam.');
    }
  };

  // Open Submissions View for Assignment
  const handleViewSubmissions = async (assignment) => {
    setViewingAssignment(assignment);
    try {
      const { data } = await academicAPI.getAssignmentById(assignment._id);
      setSubmissionsList(data.submissions);
    } catch (err) {
      setSubmissionsList([]);
    }
  };

  // Grade Submission Handler
  const handleSaveGrade = async (subId) => {
    try {
      await academicAPI.gradeSubmission(subId, {
        marksObtained: gradeMarks,
        feedback: gradeFeedback,
      });
      toast.success('Submission graded successfully!');
      setGradingSubId(null);

      // Refresh list
      if (viewingAssignment) {
        handleViewSubmissions(viewingAssignment);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Grading failed.');
    }
  };

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Academic Management Hub</h1>
          <p className="page-subtitle">Module 4 · Attendance register, assignments, exam scheduling, & auto-grade calculations</p>
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)' }}>
          {[
            { id: 'attendance', label: '📋 Attendance', icon: <UserCheck size={16} /> },
            { id: 'assignments', label: '📝 Assignments', icon: <FileText size={16} /> },
            { id: 'exams', label: '🎯 Exams & Marks', icon: <Award size={16} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '9px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
                background: activeTab === tab.id ? 'var(--accent-primary)' : 'transparent',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                transition: 'all 0.2s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: ATTENDANCE */}
      {/* ==================================================================== */}
      {activeTab === 'attendance' && (
        <div className="animate-fade-in">
          <div className="glass-card" style={{ padding: 28, marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Course Attendance Register
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                Track daily attendance per course and view real-time student attendance percentages
              </p>
            </div>

            {canManage && (
              <button
                onClick={() => setIsAttendanceModalOpen(true)}
                className="btn btn-primary"
                style={{ width: 'auto', padding: '10px 20px' }}
              >
                <UserCheck size={18} /> Mark Daily Attendance
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {courses.map((c) => (
              <div key={c._id} className="stat-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#34d399', fontFamily: 'monospace' }}>
                      {c.courseCode}
                    </span>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: 'rgba(99,102,241,0.12)', color: '#a5b4fc' }}>
                      Sem {c.semester}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
                    {c.title}
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.department}</p>
                </div>

                {canManage && (
                  <button
                    onClick={() => setIsAttendanceModalOpen(true)}
                    className="btn btn-ghost"
                    style={{ marginTop: 20, width: '100%', fontSize: 13, padding: '8px' }}
                  >
                    Open Register
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: ASSIGNMENTS */}
      {/* ==================================================================== */}
      {activeTab === 'assignments' && (
        <div className="animate-fade-in">
          {/* Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <select
                value={selectedCourseFilter}
                onChange={(e) => setSelectedCourseFilter(e.target.value)}
                className="form-input"
                style={{ width: 'auto', minWidth: 200, background: '#0f1320' }}
              >
                <option value="all">All Courses</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.courseCode} — {c.title}</option>
                ))}
              </select>
            </div>

            {canManage && (
              <button
                onClick={() => setIsAssignmentModalOpen(true)}
                className="btn btn-primary"
                style={{ width: 'auto', padding: '10px 20px' }}
              >
                <Plus size={18} /> Upload Assignment
              </button>
            )}
          </div>

          {/* Assignments List */}
          {assignments.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
              <FileText size={44} style={{ opacity: 0.3, display: 'block', margin: '0 auto 16px' }} />
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>No Assignments Found</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>No active assignments posted for this selection.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {assignments.map((as) => (
                <div key={as._id} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#818cf8', fontFamily: 'monospace' }}>
                        {as.course?.courseCode}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#fbbf24' }}>
                        Max: {as.maxMarks} Marks
                      </span>
                    </div>

                    <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8, fontFamily: 'Outfit, sans-serif' }}>
                      {as.title}
                    </h3>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.5 }}>
                      {as.description || 'No specific instructions provided.'}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 14, marginBottom: 14 }}>
                      <span>Deadline:</span>
                      <span style={{ fontWeight: 600, color: '#f87171' }}>
                        {new Date(as.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      {as.fileUrl && (
                        <a href={as.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" style={{ flex: 1, padding: '8px', fontSize: 12 }}>
                          <ExternalLink size={14} /> Problem Link
                        </a>
                      )}

                      {canManage ? (
                        <button onClick={() => handleViewSubmissions(as)} className="btn btn-primary" style={{ flex: 1, padding: '8px', fontSize: 12 }}>
                          Submissions
                        </button>
                      ) : (
                        <button onClick={() => setSubmittingAssignment(as)} className="btn btn-primary" style={{ flex: 1, padding: '8px', fontSize: 12 }}>
                          Submit Work
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: EXAMS & MARKS */}
      {/* ==================================================================== */}
      {activeTab === 'exams' && (
        <div className="animate-fade-in">
          {/* Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="form-input"
              style={{ width: 'auto', minWidth: 200, background: '#0f1320' }}
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>{c.courseCode} — {c.title}</option>
              ))}
            </select>

            {canManage && (
              <button
                onClick={() => setIsExamModalOpen(true)}
                className="btn btn-primary"
                style={{ width: 'auto', padding: '10px 20px' }}
              >
                <Plus size={18} /> Schedule Exam
              </button>
            )}
          </div>

          {/* Exams Grid */}
          {exams.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
              <Award size={44} style={{ opacity: 0.3, display: 'block', margin: '0 auto 16px' }} />
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>No Exams Scheduled</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Click "Schedule Exam" to setup midterm or final evaluations.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {exams.map((ex) => (
                <div key={ex._id} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase' }}>
                        {ex.examType}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#818cf8' }}>
                        Total: {ex.totalMarks} Marks
                      </span>
                    </div>

                    <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, fontFamily: 'Outfit, sans-serif' }}>
                      {ex.title}
                    </h3>
                    <p style={{ fontSize: 13, color: '#06b6d4', fontWeight: 600, marginBottom: 16 }}>
                      {ex.course?.courseCode} — {ex.course?.title}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 14, marginBottom: 14 }}>
                      <span>Exam Date:</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {new Date(ex.examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>

                    {canManage && (
                      <button
                        onClick={() => setActiveMarksExamId(ex._id)}
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '9px', fontSize: 13 }}
                      >
                        Enter Marks & Calculate Grades
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <AttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
      />

      <AssignmentModal
        isOpen={isAssignmentModalOpen}
        onClose={() => setIsAssignmentModalOpen(false)}
        onSave={handleSaveAssignment}
      />

      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        onSave={handleSaveExam}
      />

      <MarksEntryModal
        isOpen={!!activeMarksExamId}
        onClose={() => setActiveMarksExamId(null)}
        examId={activeMarksExamId}
        onSaved={fetchExams}
      />

      {/* Submissions List Modal */}
      {viewingAssignment && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="glass-card animate-fade-in-scale" style={{ width: '100%', maxWidth: 760, maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0, borderRadius: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>Submissions: {viewingAssignment.title}</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Course: {viewingAssignment.course?.courseCode} · Max Marks: {viewingAssignment.maxMarks}</p>
              </div>
              <button onClick={() => setViewingAssignment(null)} className="btn btn-ghost" style={{ padding: 6 }}><X size={20} /></button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {submissionsList.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px 0' }}>No submissions received yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {submissionsList.map((sub) => (
                    <div key={sub._id} style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{sub.student?.name} <span style={{ color: '#a5b4fc', fontSize: 12 }}>({sub.student?.rollNumber})</span></p>
                          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Submitted: {new Date(sub.submittedAt).toLocaleString()}</p>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: sub.status === 'graded' ? '#10b981' : '#fbbf24' }}>● {sub.status}</span>
                      </div>

                      {sub.submissionText && <p style={{ fontSize: 13, color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.2)', padding: 10, borderRadius: 8, marginBottom: 8 }}>{sub.submissionText}</p>}
                      {sub.fileUrl && <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer" className="link" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}><ExternalLink size={13} /> View Attached File</a>}

                      {/* Grade Action */}
                      {gradingSubId === sub._id ? (
                        <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input type="number" placeholder="Marks" className="form-input" style={{ width: 90, padding: '6px' }} value={gradeMarks} onChange={(e) => setGradeMarks(e.target.value)} />
                          <input type="text" placeholder="Feedback..." className="form-input" style={{ flex: 1, padding: '6px' }} value={gradeFeedback} onChange={(e) => setGradeFeedback(e.target.value)} />
                          <button onClick={() => handleSaveGrade(sub._id)} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>Save</button>
                        </div>
                      ) : (
                        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Score: {sub.marksObtained !== null ? `${sub.marksObtained} / ${viewingAssignment.maxMarks}` : 'Not graded'}</span>
                          <button onClick={() => { setGradingSubId(sub._id); setGradeMarks(sub.marksObtained || ''); setGradeFeedback(sub.feedback || ''); }} className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }}>Grade Submission</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
