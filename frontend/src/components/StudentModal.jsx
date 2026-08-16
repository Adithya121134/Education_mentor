import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, User, Hash, BookOpen, Layers, Mail, Phone, HeartHandshake, AlertCircle, Save, Calendar, Droplet, MapPin } from 'lucide-react';
import { DEPARTMENTS, SEMESTERS } from '../api/students';

const schema = yup.object({
  name: yup
    .string()
    .min(2, 'Name must be at least 2 characters')
    .required('Student name is required'),
  rollNumber: yup
    .string()
    .min(2, 'Roll number is required')
    .required('Roll number is required'),
  department: yup
    .string()
    .oneOf(DEPARTMENTS, 'Select a valid department')
    .required('Department is required'),
  semester: yup
    .number()
    .typeError('Select a valid semester')
    .min(1)
    .max(8)
    .required('Semester is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  phone: yup.string().required('Phone number is required'),
  parentDetails: yup.object({
    name: yup.string().required('Parent name is required'),
    relation: yup.string().oneOf(['Father', 'Mother', 'Guardian']).required('Relation is required'),
    phone: yup.string().required('Parent phone is required'),
    email: yup.string().email('Invalid email').nullable().transform((v) => (v === '' ? null : v)),
  }),
  dob: yup.string().nullable(),
  bloodGroup: yup.string().nullable(),
  address: yup.string().nullable(),
  status: yup.string().oneOf(['active', 'inactive', 'graduated', 'suspended']),
});

export default function StudentModal({ isOpen, onClose, onSave, student = null, isSubmitting = false }) {
  const isEdit = !!student;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      rollNumber: '',
      department: DEPARTMENTS[0],
      semester: 1,
      email: '',
      phone: '',
      parentDetails: {
        name: '',
        relation: 'Father',
        phone: '',
        email: '',
      },
      dob: '',
      bloodGroup: '',
      address: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (student) {
      reset({
        name: student.name || '',
        rollNumber: student.rollNumber || '',
        department: student.department || DEPARTMENTS[0],
        semester: student.semester || 1,
        email: student.email || '',
        phone: student.phone || '',
        parentDetails: {
          name: student.parentDetails?.name || '',
          relation: student.parentDetails?.relation || 'Father',
          phone: student.parentDetails?.phone || '',
          email: student.parentDetails?.email || '',
        },
        dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
        bloodGroup: student.bloodGroup || '',
        address: student.address || '',
        status: student.status || 'active',
      });
    } else {
      reset({
        name: '',
        rollNumber: '',
        department: DEPARTMENTS[0],
        semester: 1,
        email: '',
        phone: '',
        parentDetails: {
          name: '',
          relation: 'Father',
          phone: '',
          email: '',
        },
        dob: '',
        bloodGroup: '',
        address: '',
        status: 'active',
      });
    }
  }, [student, reset, isOpen]);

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
              background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8',
            }}>
              <User size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {isEdit ? 'Edit Student Record' : 'Add New Student'}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {isEdit ? `Updating profile for ${student?.name}` : 'Enter student and guardian details below'}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSave)} style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          
          {/* Section 1: Academic & Personal Info */}
          <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 14 }}>
              📚 Student Credentials & Academic Info
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Full Name */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name *</label>
                <div className="input-wrapper">
                  <User className="input-icon-left" size={18} />
                  <input
                    type="text"
                    placeholder="e.g. Alex Johnson"
                    className={`form-input has-icon-left ${errors.name ? 'error' : ''}`}
                    {...register('name')}
                  />
                </div>
                {errors.name && <p className="form-error"><AlertCircle size={13} />{errors.name.message}</p>}
              </div>

              {/* Roll Number */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Roll Number *</label>
                <div className="input-wrapper">
                  <Hash className="input-icon-left" size={18} />
                  <input
                    type="text"
                    placeholder="e.g. CS2026001"
                    className={`form-input has-icon-left ${errors.rollNumber ? 'error' : ''}`}
                    style={{ textTransform: 'uppercase' }}
                    {...register('rollNumber')}
                  />
                </div>
                {errors.rollNumber && <p className="form-error"><AlertCircle size={13} />{errors.rollNumber.message}</p>}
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

              {/* Email */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email Address *</label>
                <div className="input-wrapper">
                  <Mail className="input-icon-left" size={18} />
                  <input
                    type="email"
                    placeholder="student@example.com"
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
            </div>
          </div>

          {/* Section 2: Parent / Guardian Details */}
          <div style={{ marginBottom: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#34d399', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 14 }}>
              👨‍👩‍👦 Parent / Guardian Details
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Parent Name */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Parent/Guardian Name *</label>
                <div className="input-wrapper">
                  <HeartHandshake className="input-icon-left" size={18} />
                  <input
                    type="text"
                    placeholder="Parent's full name"
                    className={`form-input has-icon-left ${errors.parentDetails?.name ? 'error' : ''}`}
                    {...register('parentDetails.name')}
                  />
                </div>
                {errors.parentDetails?.name && <p className="form-error"><AlertCircle size={13} />{errors.parentDetails.name.message}</p>}
              </div>

              {/* Relation */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Relation *</label>
                <select
                  className={`form-input ${errors.parentDetails?.relation ? 'error' : ''}`}
                  style={{ background: '#0f1320' }}
                  {...register('parentDetails.relation')}
                >
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Guardian">Guardian</option>
                </select>
                {errors.parentDetails?.relation && <p className="form-error"><AlertCircle size={13} />{errors.parentDetails.relation.message}</p>}
              </div>

              {/* Parent Phone */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Parent Phone *</label>
                <div className="input-wrapper">
                  <Phone className="input-icon-left" size={18} />
                  <input
                    type="tel"
                    placeholder="+1 234 567 8900"
                    className={`form-input has-icon-left ${errors.parentDetails?.phone ? 'error' : ''}`}
                    {...register('parentDetails.phone')}
                  />
                </div>
                {errors.parentDetails?.phone && <p className="form-error"><AlertCircle size={13} />{errors.parentDetails.phone.message}</p>}
              </div>

              {/* Parent Email */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Parent Email <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>(optional)</span></label>
                <div className="input-wrapper">
                  <Mail className="input-icon-left" size={18} />
                  <input
                    type="email"
                    placeholder="parent@example.com"
                    className={`form-input has-icon-left ${errors.parentDetails?.email ? 'error' : ''}`}
                    {...register('parentDetails.email')}
                  />
                </div>
                {errors.parentDetails?.email && <p className="form-error"><AlertCircle size={13} />{errors.parentDetails.email.message}</p>}
              </div>
            </div>
          </div>

          {/* Section 3: Additional Details & Status */}
          <div style={{ paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 14 }}>
              ⚙️ Additional Record Fields
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
              {/* DOB */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Date of Birth</label>
                <div className="input-wrapper">
                  <Calendar className="input-icon-left" size={18} />
                  <input
                    type="date"
                    className="form-input has-icon-left"
                    style={{ colorScheme: 'dark' }}
                    {...register('dob')}
                  />
                </div>
              </div>

              {/* Blood Group */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Blood Group</label>
                <div className="input-wrapper">
                  <Droplet className="input-icon-left" size={18} />
                  <select
                    className="form-input has-icon-left"
                    style={{ background: '#0f1320' }}
                    {...register('bloodGroup')}
                  >
                    <option value="">Select...</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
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
                  <option value="graduated">Graduated</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            {/* Address */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Address</label>
              <div className="input-wrapper">
                <MapPin className="input-icon-left" size={18} style={{ top: 16, transform: 'none' }} />
                <textarea
                  rows={2}
                  placeholder="Street address, city, state, zip"
                  className="form-input has-icon-left"
                  style={{ resize: 'vertical', paddingTop: 12 }}
                  {...register('address')}
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12,
            marginTop: 28, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)',
          }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: 'auto', minWidth: 140 }}
            >
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving...</>
              ) : (
                <><Save size={18} /> {isEdit ? 'Update Student' : 'Create Student'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
