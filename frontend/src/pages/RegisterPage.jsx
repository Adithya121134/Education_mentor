import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const schema = yup.object({
  name: yup
    .string()
    .min(2, 'Name must be at least 2 characters')
    .required('Full name is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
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

const ROLES = [
  { id: 'student', icon: '🎓', label: 'Student', desc: 'Learn & grow' },
  { id: 'teacher', icon: '👨‍🏫', label: 'Teacher', desc: 'Teach & guide' },
];

const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8)              score++;
  if (/[A-Z]/.test(pwd))           score++;
  if (/[0-9]/.test(pwd))           score++;
  if (/[^A-Za-z0-9]/.test(pwd))    score++;
  return score;
};

const strengthConfig = [
  { color: '#ef4444', label: 'Weak' },
  { color: '#f59e0b', label: 'Fair' },
  { color: '#10b981', label: 'Good' },
  { color: '#6366f1', label: 'Strong' },
];

export default function RegisterPage() {
  const navigate    = useNavigate();
  const { register: authRegister } = useAuth();

  const [showPwd,        setShowPwd]        = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [selectedRole,   setSelectedRole]   = useState('student');
  const [serverError,    setServerError]    = useState('');
  const [pwdValue,       setPwdValue]       = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  // Track password for strength meter
  const password = watch('password', '');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await authRegister({ name: values.name, email: values.email, password: values.password, role: selectedRole });
      toast.success('Account created! Welcome to EduMentor AI 🎉');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  const strength = getStrength(password);

  return (
    <>
      <div className="auth-bg" />
      <div className="auth-container" style={{ paddingTop: 40, paddingBottom: 40 }}>
        <div className="glass-card auth-card animate-fade-in-scale">

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 32 }}>🎓</span>
              <span className="logo-text">EduMentor AI</span>
            </div>
            <span className="logo-badge">Create Account</span>
          </div>

          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
            Get started for free
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>
            Join thousands of learners and educators
          </p>

          {/* Role Selector */}
          <div style={{ marginBottom: 24 }}>
            <p className="form-label">I am a…</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  className={`role-btn ${selectedRole === role.id ? 'active' : ''}`}
                  onClick={() => setSelectedRole(role.id)}
                  style={{ padding: '16px 12px' }}
                >
                  <span className="role-icon">{role.icon}</span>
                  <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{role.label}</span>
                  <span style={{ fontSize: 11, opacity: 0.6 }}>{role.desc}</span>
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

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <div className="input-wrapper">
                <User className="input-icon-left" size={18} />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder="John Doe"
                  className={`form-input has-icon-left ${errors.name ? 'error' : ''}`}
                  {...register('name')}
                />
              </div>
              {errors.name && (
                <p className="form-error"><AlertCircle size={13} />{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <div className="input-wrapper">
                <Mail className="input-icon-left" size={18} />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`form-input has-icon-left ${errors.email ? 'error' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="form-error"><AlertCircle size={13} />{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon-left" size={18} />
                <input
                  id="reg-password"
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

              {/* Strength Meter */}
              {password && (
                <div>
                  <div className="password-strength">
                    <div
                      className="password-strength-bar"
                      style={{
                        width: `${(strength / 4) * 100}%`,
                        background: strengthConfig[Math.max(0, strength - 1)]?.color || '#ef4444',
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
              <label className="form-label" htmlFor="reg-confirm-password">Confirm Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon-left" size={18} />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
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

            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
              By registering, you agree to our{' '}
              <span className="link" style={{ cursor: 'pointer' }}>Terms of Service</span>{' '}
              and{' '}
              <span className="link" style={{ cursor: 'pointer' }}>Privacy Policy</span>.
            </p>

            <button
              id="btn-register"
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <><div className="spinner" style={{ width: 18, height: 18 }} /> Creating account…</>
              ) : (
                <><UserPlus size={18} /> Create Account</>
              )}
            </button>
          </form>

          <div className="divider">or</div>

          <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="link">Sign in</Link>
          </p>

        </div>
      </div>
    </>
  );
}
