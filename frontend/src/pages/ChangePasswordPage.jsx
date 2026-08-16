import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Lock, Eye, EyeOff, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import { userAPI } from '../api/auth';

const schema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup
    .string()
    .min(8, 'Must be at least 8 characters')
    .matches(/[A-Z]/, 'Must contain an uppercase letter')
    .matches(/[0-9]/, 'Must contain a number')
    .required('New password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm your new password'),
});

const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
};

const strengthConfig = [
  { color: '#ef4444', label: 'Weak' },
  { color: '#f59e0b', label: 'Fair' },
  { color: '#10b981', label: 'Good' },
  { color: '#6366f1', label: 'Strong' },
];

const PasswordField = ({ id, label, register: reg, name, error, placeholder }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>{label}</label>
      <div className="input-wrapper">
        <Lock className="input-icon-left" size={18} />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          className={`form-input has-icon-left has-icon-right ${error ? 'error' : ''}`}
          autoComplete="new-password"
          {...reg(name)}
        />
        <button type="button" className="input-icon-right" onClick={() => setShow(!show)}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="form-error"><AlertCircle size={13} />{error.message}</p>}
    </div>
  );
};

export default function ChangePasswordPage() {
  const [serverError, setServerError] = useState('');
  const [success,     setSuccess]     = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const newPassword = watch('newPassword', '');
  const strength    = getStrength(newPassword);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await userAPI.changePassword({
        currentPassword: values.currentPassword,
        newPassword:     values.newPassword,
      });
      toast.success('Password changed successfully! 🔐');
      setSuccess(true);
      reset();
    } catch (err) {
      setServerError(err.response?.data?.message || 'Password change failed.');
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 520 }}>
        {/* Page Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 className="page-title">Change Password</h1>
          <p className="page-subtitle">Keep your account secure with a strong password</p>
        </div>

        {/* Tips Card */}
        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          <ShieldCheck size={18} style={{ flexShrink: 0, color: '#818cf8' }} />
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            Use a password with <strong>8+ characters</strong>, including uppercase letters and numbers.
            Never share your password with anyone.
          </div>
        </div>

        <div className="glass-card" style={{ padding: 28 }}>

          {success && (
            <div className="alert alert-success" style={{ marginBottom: 20 }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>Password updated successfully!</span>
            </div>
          )}

          {serverError && (
            <div className="alert alert-error" style={{ marginBottom: 20 }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <PasswordField
              id="current-password"
              label="Current Password"
              reg={register}
              name="currentPassword"
              error={errors.currentPassword}
              placeholder="Enter your current password"
            />

            <div className="form-group">
              <label className="form-label" htmlFor="new-password">New Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon-left" size={18} />
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min. 8 characters"
                  className={`form-input has-icon-left ${errors.newPassword ? 'error' : ''}`}
                  {...register('newPassword')}
                />
              </div>
              {newPassword && (
                <div>
                  <div className="password-strength">
                    <div
                      className="password-strength-bar"
                      style={{
                        width: `${(strength / 4) * 100}%`,
                        background: strengthConfig[Math.max(0, strength - 1)]?.color,
                      }}
                    />
                  </div>
                  <p style={{ fontSize: 12, color: strengthConfig[Math.max(0, strength - 1)]?.color, marginTop: 4 }}>
                    {strengthConfig[Math.max(0, strength - 1)]?.label} password
                  </p>
                </div>
              )}
              {errors.newPassword && <p className="form-error"><AlertCircle size={13} />{errors.newPassword.message}</p>}
            </div>

            <PasswordField
              id="confirm-password"
              label="Confirm New Password"
              reg={register}
              name="confirmPassword"
              error={errors.confirmPassword}
              placeholder="Confirm your new password"
            />

            <button
              id="btn-change-password"
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ marginTop: 8 }}
            >
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 18, height: 18 }} /> Updating…</>
              ) : (
                <><ShieldCheck size={18} /> Update Password</>
              )}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
