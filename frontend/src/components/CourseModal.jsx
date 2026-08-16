import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, BookOpen, Hash, Layers, Award, User, FileText, AlertCircle, Save } from 'lucide-react';
import { DEPARTMENTS, SEMESTERS } from '../api/students';
import { teacherAPI } from '../api/teachers';

const schema = yup.object({
  courseCode: yup.string().required('Course code is required'),
  title: yup.string().min(2, 'Title must be at least 2 characters').required('Course title is required'),
  description: yup.string().nullable(),
  department: yup.string().oneOf(DEPARTMENTS).required('Department is required'),
  semester: yup.number().typeError('Select a semester').min(1).max(8).required('Semester is required'),
  credits: yup.number().typeError('Enter credits').min(1).max(6).required('Credits required'),
  assignedTeacher: yup.string().nullable(),
  status: yup.string().oneOf(['active', 'archived']),
});

export default function CourseModal({ isOpen, onClose, onSave, course = null, isSubmitting = false }) {
  const isEdit = !!course;
  const [teachers, setTeachers] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      courseCode: '',
      title: '',
      description: '',
      department: DEPARTMENTS[0],
      semester: 1,
      credits: 3,
      assignedTeacher: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (isOpen) {
      // Load teachers for dropdown
      teacherAPI.getAll({ limit: 100, status: 'active' })
        .then(({ data }) => setTeachers(data.teachers))
        .catch(() => setTeachers([]));
    }
  }, [isOpen]);

  useEffect(() => {
    if (course) {
      reset({
        courseCode: course.courseCode || '',
        title: course.title || '',
        description: course.description || '',
        department: course.department || DEPARTMENTS[0],
        semester: course.semester || 1,
        credits: course.credits || 3,
        assignedTeacher: course.assignedTeacher?._id || course.assignedTeacher || '',
        status: course.status || 'active',
      });
    } else {
      reset({
        courseCode: '',
        title: '',
        description: '',
        department: DEPARTMENTS[0],
        semester: 1,
        credits: 3,
        assignedTeacher: '',
        status: 'active',
      });
    }
  }, [course, reset, isOpen]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
    }}>
      <div
        className="glass-card animate-fade-in-scale"
        style={{
          width: '100%', maxWidth: 680, maxHeight: '90vh',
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
              background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06b6d4',
            }}>
              <BookOpen size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {isEdit ? 'Edit Course Details' : 'Add New Course'}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {isEdit ? `Updating course details for ${course?.courseCode}` : 'Define course curriculum, credits, and assigned instructor'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 10,
              padding: 8, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit(onSave)} style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Course Code */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Course Code *</label>
              <div className="input-wrapper">
                <Hash className="input-icon-left" size={18} />
                <input
                  type="text"
                  placeholder="e.g. CS101"
                  className={`form-input has-icon-left ${errors.courseCode ? 'error' : ''}`}
                  style={{ textTransform: 'uppercase' }}
                  {...register('courseCode')}
                />
              </div>
              {errors.courseCode && <p className="form-error"><AlertCircle size={13} />{errors.courseCode.message}</p>}
            </div>

            {/* Course Title */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Course Title *</label>
              <div className="input-wrapper">
                <BookOpen className="input-icon-left" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Data Structures & Algorithms"
                  className={`form-input has-icon-left ${errors.title ? 'error' : ''}`}
                  {...register('title')}
                />
              </div>
              {errors.title && <p className="form-error"><AlertCircle size={13} />{errors.title.message}</p>}
            </div>

            {/* Department */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Department *</label>
              <select
                className={`form-input ${errors.department ? 'error' : ''}`}
                style={{ background: '#0f1320' }}
                {...register('department')}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.department && <p className="form-error"><AlertCircle size={13} />{errors.department.message}</p>}
            </div>

            {/* Semester */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Semester *</label>
              <div className="input-wrapper">
                <Layers className="input-icon-left" size={18} />
                <select
                  className={`form-input has-icon-left ${errors.semester ? 'error' : ''}`}
                  style={{ appearance: 'none', background: '#0f1320' }}
                  {...register('semester')}
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </select>
              </div>
              {errors.semester && <p className="form-error"><AlertCircle size={13} />{errors.semester.message}</p>}
            </div>

            {/* Credits */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Academic Credits *</label>
              <div className="input-wrapper">
                <Award className="input-icon-left" size={18} />
                <input
                  type="number"
                  placeholder="3"
                  className={`form-input has-icon-left ${errors.credits ? 'error' : ''}`}
                  {...register('credits')}
                />
              </div>
              {errors.credits && <p className="form-error"><AlertCircle size={13} />{errors.credits.message}</p>}
            </div>

            {/* Assigned Teacher */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Assigned Faculty / Teacher</label>
              <div className="input-wrapper">
                <User className="input-icon-left" size={18} />
                <select
                  className="form-input has-icon-left"
                  style={{ appearance: 'none', background: '#0f1320' }}
                  {...register('assignedTeacher')}
                >
                  <option value="">Unassigned (Select later)</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.employeeId} · {t.department})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="form-group" style={{ marginTop: 16, marginBottom: 16 }}>
            <label className="form-label">Course Overview / Description</label>
            <div className="input-wrapper">
              <FileText className="input-icon-left" size={18} style={{ top: 16, transform: 'none' }} />
              <textarea
                rows={3}
                placeholder="Brief description of course syllabus, prerequisites, and learning objectives..."
                className="form-input has-icon-left"
                style={{ resize: 'vertical', paddingTop: 12 }}
                {...register('description')}
              />
            </div>
          </div>

          {/* Status */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Course Status</label>
            <select className="form-input" style={{ background: '#0f1320' }} {...register('status')}>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12,
            marginTop: 28, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)',
          }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ width: 'auto', minWidth: 140 }}>
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving...</>
              ) : (
                <><Save size={18} /> {isEdit ? 'Update Course' : 'Create Course'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
