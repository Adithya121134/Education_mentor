import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Mail, ArrowLeft, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { authAPI } from '../api/auth';

const schema = yup.object({
  email: yup.string().email('Invalid email address').required('Email is required'),
});

export default function ForgotPasswordPage() {
  const [sent,        setSent]        = useState(false);
  const [serverError, setServerError] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const { data } = await authAPI.forgotPassword(values);
      setSent(true);
      if (data.resetUrl) setDevResetUrl(data.resetUrl); // dev mode only
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <div className="auth-bg" />
      <div className="auth-container">
        <div className="glass-card auth-card animate-fade-in-scale">

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <span style={{ fontSize: 40 }}>🔑</span>
          </div>

          {!sent ? (
            <>
              <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Forgot your password?
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28 }}>
                No worries! Enter your email and we'll send you a reset link.
              </p>

              {serverError && (
                <div className="alert alert-error">
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group">
                  <label className="form-label" htmlFor="forgot-email">Email Address</label>
                  <div className="input-wrapper">
                    <Mail className="input-icon-left" size={18} />
                    <input
                      id="forgot-email"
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

                <button
                  id="btn-forgot-password"
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <><div className="spinner" style={{ width: 18, height: 18 }} /> Sending…</>
                  ) : (
                    <><Send size={18} /> Send Reset Link</>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Success State */
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'rgba(16,185,129,0.1)',
                border: '2px solid rgba(16,185,129,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
              }}>
                <CheckCircle2 size={28} color="#10b981" />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8, fontFamily: 'Outfit, sans-serif' }}>
                Check your inbox
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                If <strong style={{ color: 'var(--text-secondary)' }}>{getValues('email')}</strong> is registered, you'll receive a reset link within minutes.
              </p>

              {/* Dev-mode shortcut */}
              {devResetUrl && (
                <div className="alert alert-info" style={{ marginTop: 20, textAlign: 'left' }}>
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: 6, fontSize: 12 }}>🔧 DEV MODE — Reset URL:</p>
                    <Link to={devResetUrl.replace(window.location.origin, '')} className="link" style={{ fontSize: 12, wordBreak: 'break-all' }}>
                      Click here to reset password
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: 28, textAlign: 'center' }}>
            <Link to="/login" className="link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
              <ArrowLeft size={15} /> Back to Sign In
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
