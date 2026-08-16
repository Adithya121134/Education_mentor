import React, { useState, useEffect } from 'react';
import { X, Calendar, BookOpen, CheckCircle2, XCircle, Clock, Save, UserCheck, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { courseAPI } from '../api/courses';
import { studentAPI } from '../api/students';
import { academicAPI } from '../api/academic';

export default function AttendanceModal({ isOpen, onClose, onSaved }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({}); // { [studentId]: 'present' | 'absent' | 'late' }
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Fetch courses for dropdown
      courseAPI.getAll({ limit: 100, status: 'active' })
        .then(({ data }) => {
          setCourses(data.courses);
          if (data.courses.length > 0 && !selectedCourse) {
            setSelectedCourse(data.courses[0]._id);
          }
        })
        .catch(() => setCourses([]));
    }
  }, [isOpen]);

  // Load students for selected course and existing attendance for date
  useEffect(() => {
    if (selectedCourse && isOpen) {
      setLoading(true);
      const targetCourse = courses.find((c) => c._id === selectedCourse);

      if (targetCourse) {
        // Fetch students in that course's department & semester
        studentAPI.getAll({
          department: targetCourse.department,
          semester: targetCourse.semester,
          limit: 100,
        })
          .then(async ({ data: studentData }) => {
            const stList = studentData.students;
            setStudents(stList);

            // Fetch existing attendance for this course & date
            try {
              const { data: attData } = await academicAPI.getCourseAttendance(selectedCourse, { date });
              if (attData.attendance && attData.attendance.records?.length > 0) {
                const recMap = {};
                attData.attendance.records.forEach((r) => {
                  const sId = r.student._id || r.student;
                  recMap[sId] = r.status;
                });
                setRecords(recMap);
              } else {
                // Default all to Present
                const initialMap = {};
                stList.forEach((s) => { initialMap[s._id] = 'present'; });
                setRecords(initialMap);
              }
            } catch (err) {
              const initialMap = {};
              stList.forEach((s) => { initialMap[s._id] = 'present'; });
              setRecords(initialMap);
            }
          })
          .catch(() => setStudents([]))
          .finally(() => setLoading(false));
      }
    }
  }, [selectedCourse, date, isOpen, courses]);

  const handleStatusChange = (studentId, status) => {
    setRecords((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((s) => { updated[s._id] = status; });
    setRecords(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCourse) {
      toast.error('Select a course.');
      return;
    }
    if (students.length === 0) {
      toast.error('No students found for this course.');
      return;
    }

    const payloadRecords = students.map((s) => ({
      student: s._id,
      status: records[s._id] || 'present',
    }));

    setIsSubmitting(true);
    try {
      await academicAPI.markAttendance({
        courseId: selectedCourse,
        date,
        records: payloadRecords,
      });
      toast.success('Attendance saved successfully! 📋');
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save attendance.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
    }}>
      <div
        className="glass-card animate-fade-in-scale"
        style={{
          width: '100%', maxWidth: 760, maxHeight: '90vh',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          borderRadius: 24, padding: 0, border: '1px solid rgba(99,102,241,0.2)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(99,102,241,0.04)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399',
            }}>
              <UserCheck size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Mark Daily Course Attendance
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Select course & date to mark student attendance status
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        {/* Controls Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
          {/* Select Course */}
          <div>
            <label className="form-label">Course *</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="form-input"
              style={{ background: '#0f1320' }}
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.courseCode} — {c.title} (Sem {c.semester})
                </option>
              ))}
            </select>
          </div>

          {/* Select Date */}
          <div>
            <label className="form-label">Attendance Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="form-input"
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Roster Body */}
        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '20px 28px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>
              Student Roster ({students.length} Enrolled)
            </p>
            {students.length > 0 && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => handleMarkAll('present')} className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }}>
                  Mark All Present
                </button>
                <button type="button" onClick={() => handleMarkAll('absent')} className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12, color: '#f87171' }}>
                  Mark All Absent
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div className="spinner" style={{ borderTopColor: '#34d399', width: 28, height: 28 }} />
            </div>
          ) : students.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <AlertCircle size={36} style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }} />
              <p>No active students enrolled in this course's department & semester.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {students.map((st) => {
                const currentStatus = records[st._id] || 'present';

                return (
                  <div
                    key={st._id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px', borderRadius: 14, background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.05)',
                    }}
                  >
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                        {st.name} <span style={{ color: '#a5b4fc', fontSize: 12, fontFamily: 'monospace', marginLeft: 6 }}>({st.rollNumber})</span>
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.email}</p>
                    </div>

                    {/* Status Toggles */}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(st._id, 'present')}
                        style={{
                          padding: '6px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                          background: currentStatus === 'present' ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.04)',
                          color: currentStatus === 'present' ? '#34d399' : 'var(--text-muted)',
                          boxShadow: currentStatus === 'present' ? '0 0 0 1px #10b981' : 'none',
                        }}
                      >
                        ✓ Present
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusChange(st._id, 'absent')}
                        style={{
                          padding: '6px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                          background: currentStatus === 'absent' ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.04)',
                          color: currentStatus === 'absent' ? '#f87171' : 'var(--text-muted)',
                          boxShadow: currentStatus === 'absent' ? '0 0 0 1px #ef4444' : 'none',
                        }}
                      >
                        ✕ Absent
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusChange(st._id, 'late')}
                        style={{
                          padding: '6px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                          background: currentStatus === 'late' ? 'rgba(245,158,11,0.25)' : 'rgba(255,255,255,0.04)',
                          color: currentStatus === 'late' ? '#fbbf24' : 'var(--text-muted)',
                          boxShadow: currentStatus === 'late' ? '0 0 0 1px #f59e0b' : 'none',
                        }}
                      >
                        ⏰ Late
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12,
            marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)',
          }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting || students.length === 0} style={{ width: 'auto', minWidth: 160 }}>
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving...</>
              ) : (
                <><Save size={18} /> Save Attendance</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
