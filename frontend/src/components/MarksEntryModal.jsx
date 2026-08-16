import React, { useState, useEffect } from 'react';
import { X, Award, Save, AlertCircle, CheckCircle2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { academicAPI } from '../api/academic';

const calculateGrade = (pct) => {
  if (pct >= 90) return { grade: 'A+', color: '#10b981', bg: 'rgba(16,185,129,0.15)' };
  if (pct >= 80) return { grade: 'A',  color: '#34d399', bg: 'rgba(52,211,153,0.15)' };
  if (pct >= 70) return { grade: 'B',  color: '#6366f1', bg: 'rgba(99,102,241,0.15)' };
  if (pct >= 60) return { grade: 'C',  color: '#fbbf24', bg: 'rgba(245,158,11,0.15)' };
  if (pct >= 50) return { grade: 'D',  color: '#06b6d4', bg: 'rgba(6,182,212,0.15)' };
  return { grade: 'F', color: '#f87171', bg: 'rgba(239,68,68,0.15)' };
};

export default function MarksEntryModal({ isOpen, onClose, examId, onSaved }) {
  const [exam, setExam] = useState(null);
  const [students, setStudents] = useState([]);
  const [marksState, setMarksState] = useState({}); // { [studentId]: { marksObtained, remarks } }
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && examId) {
      setLoading(true);
      academicAPI.getExamById(examId)
        .then(({ data }) => {
          setExam(data.exam);
          setStudents(data.students || []);

          // Pre-fill existing marks if available
          const existingMap = {};
          if (data.existingMarks && data.existingMarks.length > 0) {
            data.existingMarks.forEach((m) => {
              const sId = m.student._id || m.student;
              existingMap[sId] = {
                marksObtained: m.marksObtained,
                remarks: m.remarks || '',
              };
            });
          }
          setMarksState(existingMap);
        })
        .catch(() => toast.error('Failed to load exam details.'))
        .finally(() => setLoading(false));
    }
  }, [isOpen, examId]);

  const handleMarkChange = (studentId, value) => {
    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        marksObtained: value,
      },
    }));
  };

  const handleRemarksChange = (studentId, value) => {
    setMarksState((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks: value,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!exam) return;

    const payloadMarks = students
      .map((st) => {
        const val = marksState[st._id]?.marksObtained;
        if (val !== undefined && val !== null && val !== '') {
          return {
            studentId: st._id,
            marksObtained: parseFloat(val),
            remarks: marksState[st._id]?.remarks || '',
          };
        }
        return null;
      })
      .filter(Boolean);

    if (payloadMarks.length === 0) {
      toast.error('Please enter marks for at least one student.');
      return;
    }

    setIsSubmitting(true);
    try {
      await academicAPI.saveExamMarks(exam._id, { marks: payloadRecordsPayload(payloadMarks) });
      toast.success('Exam marks and grades saved successfully! 📊');
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save marks.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const payloadRecordsPayload = (arr) => arr;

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
          width: '100%', maxWidth: 840, maxHeight: '90vh',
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
              background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8',
            }}>
              <Award size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Batch Marks Entry Sheet
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {exam ? `${exam.title} (${exam.course?.courseCode}) · Total Marks: ${exam.totalMarks}` : 'Loading...'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 10, padding: 8, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '20px 28px', display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
              <div className="spinner" style={{ borderTopColor: '#6366f1', width: 32, height: 32 }} />
            </div>
          ) : students.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <AlertCircle size={36} style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }} />
              <p>No active students enrolled in this course department/semester.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="user-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th style={{ width: 140 }}>Marks Obtained</th>
                    <th>% Score</th>
                    <th>Grade</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st) => {
                    const rawVal = marksState[st._id]?.marksObtained;
                    const valNum = parseFloat(rawVal);
                    const hasVal = !isNaN(valNum) && rawVal !== '';
                    const totalM = exam?.totalMarks || 100;
                    const pct = hasVal ? Math.round((valNum / totalM) * 100) : 0;
                    const gradeObj = hasVal ? calculateGrade(pct) : null;

                    return (
                      <tr key={st._id}>
                        <td style={{ fontWeight: 700, color: '#a5b4fc', fontSize: 13, fontFamily: 'monospace' }}>
                          {st.rollNumber}
                        </td>

                        <td style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                          {st.name}
                        </td>

                        <td>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max={totalM}
                            placeholder={`0 - ${totalM}`}
                            className="form-input"
                            style={{ padding: '6px 10px', fontSize: 13, width: 110 }}
                            value={rawVal !== undefined ? rawVal : ''}
                            onChange={(e) => handleMarkChange(st._id, e.target.value)}
                          />
                        </td>

                        <td style={{ fontWeight: 600, fontSize: 13, color: hasVal ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {hasVal ? `${pct}%` : '—'}
                        </td>

                        <td>
                          {gradeObj ? (
                            <span style={{
                              padding: '3px 10px', borderRadius: 12, fontSize: 12, fontWeight: 800,
                              background: gradeObj.bg, color: gradeObj.color, border: `1px solid ${gradeObj.color}30`,
                            }}>
                              {gradeObj.grade}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                          )}
                        </td>

                        <td>
                          <input
                            type="text"
                            placeholder="Optional remark..."
                            className="form-input"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            value={marksState[st._id]?.remarks || ''}
                            onChange={(e) => handleRemarksChange(st._id, e.target.value)}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
                <><Save size={18} /> Save Marks & Grades</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
