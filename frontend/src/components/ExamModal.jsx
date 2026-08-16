import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, Award, BookOpen, Calendar, AlertCircle, Save, CheckCircle } from 'lucide-react';
import { courseAPI } from '../api/courses';
import { EXAM_TYPES } from '../api/academic';

const schema = yup.object({
  title: yup.string().min(2, 'Title must be at least 2 characters').required('Exam title is required'),
  courseId: yup.string().required('Course selection is required'),
  examType: yup.string().oneOf(['midterm', 'final', 'quiz', 'practical', 'assignment']).required('Select exam type'),
  examDate: yup.string().required('Exam date is required'),
  totalMarks: yup.number().typeError('Must be a number').min(1).default(100),
  passingMarks: yup.number().typeError('Must be a number').min(0).default(40),
});

export default function ExamModal({ isOpen, onClose, onSave, isSubmitting = false }) {
  const [courses, setCourses] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      courseId: '',
      examType: 'midterm',
      examDate: '',
      totalMarks: 100,
      passingMarks: 40,
    },
  });

  useEffect(() => {
    if (isOpen) {
      courseAPI.getAll({ limit: 100, status: 'active' })
        .then(({ data }) => {
          setCourses(data.courses);
          if (data.courses.length > 0) {
            reset((prev) => ({ ...prev, courseId: data.courses[0]._id }));
          }
        })
        .catch(() => setCourses([]));
    }
  }, [isOpen, reset]);

  const onSubmit = async (values) => {
    await onSave(values);
    reset();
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
          width: '100%', maxWidth: 640,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          borderRadius: 24, padding: 0, border: '1px solid rgba(99,102,241,0.2)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(99,102,241,0.04)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24',
            }}>
              <Award size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Schedule New Exam / Quiz
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Set exam title, course, type, date, total score, and passing criteria
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ padding: 24 }}>
          {/* Exam Title */}
          <div className="form-group">
            <label className="form-label">Exam Title *</label>
            <div className="input-wrapper">
              <Award className="input-icon-left" size={18} />
              <input
                type="text"
                placeholder="e.g. Midterm Evaluation — Spring 2026"
                className={`form-input has-icon-left ${errors.title ? 'error' : ''}`}
                {...register('title')}
              />
            </div>
            {errors.title && <p className="form-error"><AlertCircle size={13} />{errors.title.message}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Course Selector */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Course *</label>
              <div className="input-wrapper">
                <BookOpen className="input-icon-left" size={18} />
                <select
                  className={`form-input has-icon-left ${errors.courseId ? 'error' : ''}`}
                  style={{ appearance: 'none', background: '#0f1320' }}
                  {...register('courseId')}
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.courseCode} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              {errors.courseId && <p className="form-error"><AlertCircle size={13} />{errors.courseId.message}</p>}
            </div>

            {/* Exam Type */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Exam Category *</label>
              <select className="form-input" style={{ background: '#0f1320' }} {...register('examType')}>
                {EXAM_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 16 }}>
            {/* Exam Date */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Exam Date *</label>
              <div className="input-wrapper">
                <Calendar className="input-icon-left" size={18} />
                <input
                  type="date"
                  className={`form-input has-icon-left ${errors.examDate ? 'error' : ''}`}
                  style={{ colorScheme: 'dark' }}
                  {...register('examDate')}
                />
              </div>
              {errors.examDate && <p className="form-error"><AlertCircle size={13} />{errors.examDate.message}</p>}
            </div>

            {/* Total Marks */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Total Marks *</label>
              <input
                type="number"
                placeholder="100"
                className="form-input"
                {...register('totalMarks')}
              />
            </div>

            {/* Passing Marks */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Passing Marks</label>
              <input
                type="number"
                placeholder="40"
                className="form-input"
                {...register('passingMarks')}
              />
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12,
            marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)',
          }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ width: 'auto', minWidth: 160 }}>
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Scheduling...</>
              ) : (
                <><Save size={18} /> Schedule Exam</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
