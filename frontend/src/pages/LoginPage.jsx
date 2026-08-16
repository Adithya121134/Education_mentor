import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Mail, Lock, Eye, EyeOff, AlertCircle, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const schema = yup.object({
  email:    yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().required('Password is required'),
});

const ROLE_ICONS = { student: '🎓', teacher: '👨‍🏫', admin: '⚙️' };
const ROLES = ['student', 'teacher', 'admin'];

export default function LoginPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();

  const [showPwd,    setShowPwd]    = useState(false);
  const [serverError, setServerError] = useState('');
  const [selectedRole, setSelectedRole] = useState('student');

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login({ ...values, role: selectedRole });
      toast.success('Welcome back! 👋');
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <>
      <div className="auth-bg" />
      <div className="auth-container">
        <div className="glass-card auth-card animate-fade-in-scale">

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 32 }}>🎓</span>
              <span className="logo-text">EduMentor AI</span>
            </div>
            <span className="logo-badge">Module 1 · Auth</span>
          </div>

          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
            Welcome back
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28 }}>
            Sign in to continue to your account
          </p>

          {/* Role Selector */}
          <div style={{ marginBottom: 24 }}>
            <p className="form-label">Login as</p>
            <div className="role-grid">
              {ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  className={`role-btn ${selectedRole === role ? 'active' : ''}`}
                  onClick={() => setSelectedRole(role)}
                >
                  <span className="role-icon">{ROLE_ICONS[role]}</span>
                  <span style={{ textTransform: 'capitalize' }}>{role}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{serverError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <div className="input-wrapper">
                <Mail className="input-icon-left" size={18} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`form-input has-icon-left ${errors.email ? 'error' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="form-error">
                  <AlertCircle size={13} />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label className="form-label" htmlFor="login-password" style={{ marginBottom: 0 }}>Password</label>
                <Link to="/forgot-password" className="link" style={{ fontSize: 13 }}>
                  Forgot password?
                </Link>
              </div>
              <div className="input-wrapper">
                <Lock className="input-icon-left" size={18} />
                <input
                  id="login-password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`form-input has-icon-left has-icon-right ${errors.password ? 'error' : ''}`}
                  {...register('password')}
                />
                <button type="button" className="input-icon-right" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="form-error">
                  <AlertCircle size={13} />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              id="btn-login"
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ marginTop: 8 }}
            >
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 18, height: 18 }} /> Signing in…</>
              ) : (
                <><LogIn size={18} /> Sign In</>
              )}
            </button>
          </form>

          <div className="divider">or</div>

          <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="link">Create one</Link>
          </p>

        </div>
      </div>
    </>
  );
}
