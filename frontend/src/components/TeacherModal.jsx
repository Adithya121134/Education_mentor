import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, User, Hash, Mail, Phone, BookOpen, Briefcase, Award, Calendar, AlertCircle, Save, Star } from 'lucide-react';
import { DEPARTMENTS } from '../api/students';
import { DESIGNATIONS } from '../api/teachers';

const schema = yup.object({
  name: yup.string().min(2, 'Name must be at least 2 characters').required('Teacher name is required'),
  employeeId: yup.string().required('Employee ID is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  phone: yup.string().required('Phone number is required'),
  department: yup.string().oneOf(DEPARTMENTS).required('Department is required'),
  designation: yup.string().oneOf(DESIGNATIONS).required('Designation is required'),
  qualification: yup.string().nullable(),
  experienceYears: yup.number().typeError('Must be a number').min(0, 'Cannot be negative').default(0),
  specialization: yup.string().nullable(),
  joiningDate: yup.string().nullable(),
  status: yup.string().oneOf(['active', 'inactive', 'on_leave']),
});

export default function TeacherModal({ isOpen, onClose, onSave, teacher = null, isSubmitting = false }) {
  const isEdit = !!teacher;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      employeeId: '',
      email: '',
      phone: '',
      department: DEPARTMENTS[0],
      designation: 'Assistant Professor',
      qualification: '',
      experienceYears: 0,
      specialization: '',
      joiningDate: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (teacher) {
      reset({
        name: teacher.name || '',
        employeeId: teacher.employeeId || '',
        email: teacher.email || '',
        phone: teacher.phone || '',
        department: teacher.department || DEPARTMENTS[0],
        designation: teacher.designation || 'Assistant Professor',
        qualification: teacher.qualification || '',
        experienceYears: teacher.experienceYears || 0,
        specialization: teacher.specialization || '',
        joiningDate: teacher.joiningDate ? new Date(teacher.joiningDate).toISOString().split('T')[0] : '',
        status: teacher.status || 'active',
      });
    } else {
      reset({
        name: '',
        employeeId: '',
        email: '',
        phone: '',
        department: DEPARTMENTS[0],
        designation: 'Assistant Professor',
        qualification: '',
        experienceYears: 0,
        specialization: '',
        joiningDate: '',
        status: 'active',
      });
    }
  }, [teacher, reset, isOpen]);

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
          width: '100%', maxWidth: 720, maxHeight: '90vh',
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
              background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24',
            }}>
              <User size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {isEdit ? 'Edit Faculty Record' : 'Add New Teacher'}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {isEdit ? `Updating profile for ${teacher?.name}` : 'Enter faculty credentials and department details'}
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
            {/* Full Name */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name *</label>
              <div className="input-wrapper">
                <User className="input-icon-left" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Dr. Robert Vance"
                  className={`form-input has-icon-left ${errors.name ? 'error' : ''}`}
                  {...register('name')}
                />
              </div>
              {errors.name && <p className="form-error"><AlertCircle size={13} />{errors.name.message}</p>}
            </div>

            {/* Employee ID */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Employee ID *</label>
              <div className="input-wrapper">
                <Hash className="input-icon-left" size={18} />
                <input
                  type="text"
                  placeholder="e.g. EMP2026001"
                  className={`form-input has-icon-left ${errors.employeeId ? 'error' : ''}`}
                  style={{ textTransform: 'uppercase' }}
                  {...register('employeeId')}
                />
              </div>
              {errors.employeeId && <p className="form-error"><AlertCircle size={13} />{errors.employeeId.message}</p>}
            </div>

            {/* Email */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address *</label>
              <div className="input-wrapper">
                <Mail className="input-icon-left" size={18} />
                <input
                  type="email"
                  placeholder="teacher@example.com"
                  className={`form-input has-icon-left ${errors.email ? 'error' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="form-error"><AlertCircle size={13} />{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Phone Number *</label>
              <div className="input-wrapper">
                <Phone className="input-icon-left" size={18} />
                <input
                  type="tel"
                  placeholder="+1 234 567 8900"
                  className={`form-input has-icon-left ${errors.phone ? 'error' : ''}`}
                  {...register('phone')}
                />
              </div>
              {errors.phone && <p className="form-error"><AlertCircle size={13} />{errors.phone.message}</p>}
            </div>

            {/* Department */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Department *</label>
              <div className="input-wrapper">
                <BookOpen className="input-icon-left" size={18} />
                <select
                  className={`form-input has-icon-left ${errors.department ? 'error' : ''}`}
                  style={{ appearance: 'none', background: '#0f1320' }}
                  {...register('department')}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              {errors.department && <p className="form-error"><AlertCircle size={13} />{errors.department.message}</p>}
            </div>

            {/* Designation */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Designation *</label>
              <div className="input-wrapper">
                <Briefcase className="input-icon-left" size={18} />
                <select
                  className={`form-input has-icon-left ${errors.designation ? 'error' : ''}`}
                  style={{ appearance: 'none', background: '#0f1320' }}
                  {...register('designation')}
                >
                  {DESIGNATIONS.map((des) => (
                    <option key={des} value={des}>{des}</option>
                  ))}
                </select>
              </div>
              {errors.designation && <p className="form-error"><AlertCircle size={13} />{errors.designation.message}</p>}
            </div>

            {/* Qualification */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Highest Qualification</label>
              <div className="input-wrapper">
                <Award className="input-icon-left" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Ph.D. in Computer Science"
                  className="form-input has-icon-left"
                  {...register('qualification')}
                />
              </div>
            </div>

            {/* Experience Years */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Experience (Years)</label>
              <div className="input-wrapper">
                <Star className="input-icon-left" size={18} />
                <input
                  type="number"
                  placeholder="e.g. 8"
                  className="form-input has-icon-left"
                  {...register('experienceYears')}
                />
              </div>
            </div>

            {/* Specialization */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Area of Specialization</label>
              <input
                type="text"
                placeholder="e.g. Artificial Intelligence & ML"
                className="form-input"
                {...register('specialization')}
              />
            </div>

            {/* Status */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Status</label>
              <select
                className="form-input"
                style={{ background: '#0f1320' }}
                {...register('status')}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
              </select>
            </div>
          </div>

          {/* Footer Buttons */}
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
                <><Save size={18} /> {isEdit ? 'Update Teacher' : 'Create Teacher'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
