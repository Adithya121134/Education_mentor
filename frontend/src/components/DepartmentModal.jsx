import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, BookOpen, User, FileText, AlertCircle, Save } from 'lucide-react';

const schema = yup.object({
  code: yup.string().required('Department code is required (e.g. CS)'),
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Department name is required'),
  headOfDepartment: yup.string().nullable(),
  description: yup.string().nullable(),
});

export default function DepartmentModal({ isOpen, onClose, onSave, department = null, isSubmitting = false }) {
  const isEdit = !!department;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      code: '',
      name: '',
      headOfDepartment: '',
      description: '',
    },
  });

  useEffect(() => {
    if (department) {
      reset({
        code: department.code || '',
        name: department.name || '',
        headOfDepartment: department.headOfDepartment || '',
        description: department.description || '',
      });
    } else {
      reset({
        code: '',
        name: '',
        headOfDepartment: '',
        description: '',
      });
    }
  }, [department, reset, isOpen]);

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
          width: '100%', maxWidth: 540,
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
              background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa',
            }}>
              <BookOpen size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {isEdit ? 'Edit Department' : 'Add Academic Department'}
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {isEdit ? `Updating details for ${department?.code}` : 'Define department code, title, HOD, and syllabus focus'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit(onSave)} style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
            {/* Department Code */}
            <div className="form-group">
              <label className="form-label">Code *</label>
              <input
                type="text"
                placeholder="e.g. CS"
                className={`form-input ${errors.code ? 'error' : ''}`}
                style={{ textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700 }}
                {...register('code')}
              />
              {errors.code && <p className="form-error"><AlertCircle size={12} />{errors.code.message}</p>}
            </div>

            {/* Department Name */}
            <div className="form-group">
              <label className="form-label">Department Name *</label>
              <input
                type="text"
                placeholder="e.g. Computer Science"
                className={`form-input ${errors.name ? 'error' : ''}`}
                {...register('name')}
              />
              {errors.name && <p className="form-error"><AlertCircle size={12} />{errors.name.message}</p>}
            </div>
          </div>

          {/* Head of Department */}
          <div className="form-group">
            <label className="form-label">Head of Department (HOD)</label>
            <div className="input-wrapper">
              <User className="input-icon-left" size={18} />
              <input
                type="text"
                placeholder="e.g. Dr. Robert Vance"
                className="form-input has-icon-left"
                {...register('headOfDepartment')}
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Description / Focus Area</label>
            <textarea
              rows={3}
              placeholder="Computing, Software Engineering, AI, and Network Systems..."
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
            <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ width: 'auto', minWidth: 140 }}>
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving...</>
              ) : (
                <><Save size={18} /> {isEdit ? 'Update Dept' : 'Create Dept'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
