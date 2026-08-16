import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, FileText, Link as LinkIcon, HardDrive, AlertCircle, Upload } from 'lucide-react';
import { MATERIAL_TYPES } from '../api/courses';

const schema = yup.object({
  title: yup.string().min(2, 'Title must be at least 2 characters').required('Material title is required'),
  type: yup.string().oneOf(['pdf', 'notes', 'video', 'assignment', 'other']).required('Select a material type'),
  fileUrl: yup.string().url('Enter a valid URL or link').required('Material URL or link is required'),
  fileSize: yup.string().nullable(),
});

export default function MaterialModal({ isOpen, onClose, onSave, isSubmitting = false }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      type: 'pdf',
      fileUrl: '',
      fileSize: '',
    },
  });

  const onSubmit = async (values) => {
    await onSave(values);
    reset();
  };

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
              background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399',
            }}>
              <Upload size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Add Study Material
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Attach document links, lecture videos, notes, or assignment files
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8,
              padding: 6, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ padding: 24 }}>
          {/* Material Title */}
          <div className="form-group">
            <label className="form-label">Material Title *</label>
            <div className="input-wrapper">
              <FileText className="input-icon-left" size={18} />
              <input
                type="text"
                placeholder="e.g. Chapter 1 - Data Models & Architecture PDF"
                className={`form-input has-icon-left ${errors.title ? 'error' : ''}`}
                {...register('title')}
              />
            </div>
            {errors.title && <p className="form-error"><AlertCircle size={13} />{errors.title.message}</p>}
          </div>

          {/* Material Type */}
          <div className="form-group">
            <label className="form-label">Resource Type *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {MATERIAL_TYPES.map((t) => (
                <label
                  key={t.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px',
                    borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)',
                    background: 'rgba(255,255,255,0.02)', cursor: 'pointer', fontSize: 13,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <input type="radio" value={t.id} style={{ accentColor: '#6366f1' }} {...register('type')} />
                  <span>{t.icon} {t.label.split(' ')[0]}</span>
                </label>
              ))}
            </div>
          </div>

          {/* File URL */}
          <div className="form-group">
            <label className="form-label">File / Resource Link URL *</label>
            <div className="input-wrapper">
              <LinkIcon className="input-icon-left" size={18} />
              <input
                type="url"
                placeholder="https://drive.google.com/file/d/..."
                className={`form-input has-icon-left ${errors.fileUrl ? 'error' : ''}`}
                {...register('fileUrl')}
              />
            </div>
            {errors.fileUrl && <p className="form-error"><AlertCircle size={13} />{errors.fileUrl.message}</p>}
          </div>

          {/* File Size */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">File Size <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>(optional)</span></label>
            <div className="input-wrapper">
              <HardDrive className="input-icon-left" size={18} />
              <input
                type="text"
                placeholder="e.g. 3.5 MB"
                className="form-input has-icon-left"
                {...register('fileSize')}
              />
            </div>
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
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Adding...</>
              ) : (
                <><Upload size={16} /> Attach Resource</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
