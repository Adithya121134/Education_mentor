import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { setAccessToken } from '../api/axiosInstance';

const schema = yup.object({
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Must contain an uppercase letter')
    .matches(/[0-9]/, 'Must contain a number')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
});

const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8)             score++;
  if (/[A-Z]/.test(pwd))          score++;
  if (/[0-9]/.test(pwd))          score++;
  if (/[^A-Za-z0-9]/.test(pwd))   score++;
  return score;
};

const strengthConfig = [
  { color: '#ef4444', label: 'Weak' },
  { color: '#f59e0b', label: 'Fair' },
  { color: '#10b981', label: 'Good' },
  { color: '#6366f1', label: 'Strong' },
];

export default function ResetPasswordPage() {
  const { token }   = useParams();
  const navigate    = useNavigate();
  const { updateUser } = useAuth();

  const [showPwd,        setShowPwd]        = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [serverError,    setServerError]    = useState('');
  const [success,        setSuccess]        = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const password = watch('password', '');
  const strength = getStrength(password);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const { data } = await authAPI.resetPassword(token, { password: values.password });
      setAccessToken(data.accessToken);
      updateUser(data.user);
      setSuccess(true);
      toast.success('Password reset successfully!');
      setTimeout(() => navigate('/dashboard', { replace: true }), 2000);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Reset failed. The link may have expired.');
    }
  };

  return (
    <>
      <div className="auth-bg" />
      <div className="auth-container">
        <div className="glass-card auth-card animate-fade-in-scale">

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%',
              background: 'rgba(99,102,241,0.1)',
              border: '2px solid rgba(99,102,241,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <KeyRound size={26} color="#6366f1" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
              Create new password
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 6 }}>
              Your new password must be different from previous ones
            </p>
          </div>

          {success ? (
            <div style={{ textAlign: 'center' }}>
              <CheckCircle2 size={48} color="#10b981" style={{ margin: '0 auto 16px' }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
                Password updated! Redirecting to dashboard…
              </p>
              <div className="spinner" style={{ margin: '16px auto 0', borderTopColor: '#6366f1' }} />
            </div>
          ) : (
            <>
              {serverError && (
                <div className="alert alert-error">
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)}>
                {/* New Password */}
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-password">New Password</label>
                  <div className="input-wrapper">
                    <Lock className="input-icon-left" size={18} />
                    <input
                      id="reset-password"
                      type={showPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                      className={`form-input has-icon-left has-icon-right ${errors.password ? 'error' : ''}`}
                      {...register('password')}
                    />
                    <button type="button" className="input-icon-right" onClick={() => setShowPwd(!showPwd)}>
                      {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {password && (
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

                  {errors.password && (
                    <p className="form-error"><AlertCircle size={13} />{errors.password.message}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="form-group">
                  <label className="form-label" htmlFor="reset-confirm-password">Confirm New Password</label>
                  <div className="input-wrapper">
                    <Lock className="input-icon-left" size={18} />
                    <input
                      id="reset-confirm-password"
                      type={showConfirmPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Confirm your new password"
                      className={`form-input has-icon-left has-icon-right ${errors.confirmPassword ? 'error' : ''}`}
                      {...register('confirmPassword')}
                    />
                    <button type="button" className="input-icon-right" onClick={() => setShowConfirmPwd(!showConfirmPwd)}>
                      {showConfirmPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="form-error"><AlertCircle size={13} />{errors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  id="btn-reset-password"
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <><div className="spinner" style={{ width: 18, height: 18 }} /> Resetting…</>
                  ) : (
                    <><KeyRound size={18} /> Reset Password</>
                  )}
                </button>
              </form>
            </>
          )}

          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <Link to="/login" className="link" style={{ fontSize: 13 }}>← Back to Sign In</Link>
          </div>

        </div>
      </div>
    </>
  );
}
