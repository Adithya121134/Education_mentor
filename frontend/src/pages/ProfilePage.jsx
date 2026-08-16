import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { User, Mail, Phone, FileText, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../api/auth';

const schema = yup.object({
  name:  yup.string().min(2, 'Name too short').required('Name is required'),
  bio:   yup.string().max(300, 'Bio too long'),
  phone: yup.string().max(20, 'Phone too long'),
});

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

const ROLE_COLORS = {
  admin:   { bg: 'rgba(239,68,68,0.15)',   color: '#f87171' },
  teacher: { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24' },
  student: { bg: 'rgba(16,185,129,0.15)', color: '#34d399' },
};

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [serverError, setServerError] = useState('');
  const roleStyle = ROLE_COLORS[user?.role] || ROLE_COLORS.student;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name:  user?.name  || '',
      bio:   user?.bio   || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const { data } = await userAPI.updateMe(values);
      updateUser(data.user);
      toast.success('Profile updated! ✅');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Update failed. Try again.');
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 640 }}>
        {/* Page Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information</p>
        </div>

        {/* Profile Card */}
        <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
          {/* Avatar Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="avatar lg">
              {user?.avatar
                ? <img src={user.avatar} alt={user?.name} />
                : <span>{getInitials(user?.name)}</span>
              }
            </div>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {user?.name}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{user?.email}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <span
                  className="role-tag"
                  style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.color}35` }}
                >
                  {user?.role === 'admin' && '⚙️ '}
                  {user?.role === 'teacher' && '👨‍🏫 '}
                  {user?.role === 'student' && '🎓 '}
                  {user?.role}
                </span>
                {user?.profileCompleted && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#10b981' }}>
                    <CheckCircle2 size={13} /> Complete
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Account Info */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
            background: 'rgba(255,255,255,0.02)', borderRadius: 12, padding: 16, marginBottom: 24
          }}>
            {[
              { label: 'Member Since',   value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—' },
              { label: 'Last Updated',   value: 'Just now' },
            ].map((item) => (
              <div key={item.label}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                  {item.label}
                </p>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{item.value}</p>
              </div>
            ))}
          </div>

          {/* Edit Form */}
          {serverError && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0 }} /><span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">Full Name</label>
              <div className="input-wrapper">
                <User className="input-icon-left" size={18} />
                <input
                  id="profile-name"
                  type="text"
                  className={`form-input has-icon-left ${errors.name ? 'error' : ''}`}
                  placeholder="Your full name"
                  {...register('name')}
                />
              </div>
              {errors.name && <p className="form-error"><AlertCircle size={13} />{errors.name.message}</p>}
            </div>

            {/* Email (read-only) */}
            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">Email Address</label>
              <div className="input-wrapper">
                <Mail className="input-icon-left" size={18} />
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  className="form-input has-icon-left"
                  style={{ opacity: 0.5, cursor: 'not-allowed' }}
                />
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Email cannot be changed here.</p>
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="profile-phone">Phone Number <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>(optional)</span></label>
              <div className="input-wrapper">
                <Phone className="input-icon-left" size={18} />
                <input
                  id="profile-phone"
                  type="tel"
                  className={`form-input has-icon-left ${errors.phone ? 'error' : ''}`}
                  placeholder="+1 234 567 8900"
                  {...register('phone')}
                />
              </div>
              {errors.phone && <p className="form-error"><AlertCircle size={13} />{errors.phone.message}</p>}
            </div>

            {/* Bio */}
            <div className="form-group">
              <label className="form-label" htmlFor="profile-bio">Bio <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>(optional)</span></label>
              <div className="input-wrapper">
                <FileText className="input-icon-left" size={18} style={{ top: 16, transform: 'none' }} />
                <textarea
                  id="profile-bio"
                  rows={3}
                  className={`form-input has-icon-left ${errors.bio ? 'error' : ''}`}
                  placeholder="Tell us a bit about yourself…"
                  style={{ resize: 'vertical', paddingTop: 13 }}
                  {...register('bio')}
                />
              </div>
              {errors.bio && <p className="form-error"><AlertCircle size={13} />{errors.bio.message}</p>}
            </div>

            <button
              id="btn-save-profile"
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !isDirty}
            >
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 18, height: 18 }} /> Saving…</>
              ) : (
                <><Save size={18} /> Save Changes</>
              )}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
