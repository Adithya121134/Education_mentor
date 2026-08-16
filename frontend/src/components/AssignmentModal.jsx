import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, FileText, BookOpen, Calendar, Award, Link as LinkIcon, AlertCircle, Save } from 'lucide-react';
import { courseAPI } from '../api/courses';

const schema = yup.object({
  title: yup.string().min(2, 'Title must be at least 2 characters').required('Assignment title is required'),
  description: yup.string().nullable(),
  courseId: yup.string().required('Course selection is required'),
  dueDate: yup.string().required('Due date is required'),
  maxMarks: yup.number().typeError('Must be a number').min(1).default(100),
  fileUrl: yup.string().nullable(),
});

export default function AssignmentModal({ isOpen, onClose, onSave, isSubmitting = false }) {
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
      description: '',
      courseId: '',
      dueDate: '',
      maxMarks: 100,
      fileUrl: '',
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
              background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8',
            }}>
              <FileText size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Upload New Assignment
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Set title, course, deadline, max score, and attachment details
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ padding: 24 }}>
          {/* Assignment Title */}
          <div className="form-group">
            <label className="form-label">Assignment Title *</label>
            <div className="input-wrapper">
              <FileText className="input-icon-left" size={18} />
              <input
                type="text"
                placeholder="e.g. Assignment 1 — Database Query Optimization"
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

            {/* Due Date */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Due Date *</label>
              <div className="input-wrapper">
                <Calendar className="input-icon-left" size={18} />
                <input
                  type="datetime-local"
                  className={`form-input has-icon-left ${errors.dueDate ? 'error' : ''}`}
                  style={{ colorScheme: 'dark' }}
                  {...register('dueDate')}
                />
              </div>
              {errors.dueDate && <p className="form-error"><AlertCircle size={13} />{errors.dueDate.message}</p>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
            {/* Max Marks */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Max Marks</label>
              <div className="input-wrapper">
                <Award className="input-icon-left" size={18} />
                <input
                  type="number"
                  placeholder="100"
                  className="form-input has-icon-left"
                  {...register('maxMarks')}
                />
              </div>
            </div>

            {/* Attachment Link */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Attachment / Problem Sheet URL</label>
              <div className="input-wrapper">
                <LinkIcon className="input-icon-left" size={18} />
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  className="form-input has-icon-left"
                  {...register('fileUrl')}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
            <label className="form-label">Instructions / Description</label>
            <textarea
              rows={3}
              placeholder="Instructions, guidelines, and submission format details..."
              className="form-input"
              style={{ resize: 'vertical' }}
              {...register('description')}
            />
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
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Creating...</>
              ) : (
                <><Save size={18} /> Create Assignment</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
