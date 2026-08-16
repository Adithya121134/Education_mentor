import React from 'react';
import { X, User, Hash, BookOpen, Layers, Mail, Phone, HeartHandshake, Calendar, Droplet, MapPin, ShieldCheck, Clock } from 'lucide-react';

const STATUS_CONFIG = {
  active:    { label: 'Active',    bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  inactive:  { label: 'Inactive',  bg: 'rgba(239,68,68,0.12)',  color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  graduated: { label: 'Graduated', bg: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: 'rgba(99,102,241,0.25)' },
  suspended: { label: 'Suspended', bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function StudentDetailModal({ isOpen, onClose, student }) {
  if (!isOpen || !student) return null;

  const statusStyle = STATUS_CONFIG[student.status] || STATUS_CONFIG.active;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
    }}>
      <div
        className="glass-card animate-fade-in-scale"
        style={{
          width: '100%', maxWidth: 640, maxHeight: '90vh',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          borderRadius: 24, padding: 0, border: '1px solid rgba(99,102,241,0.2)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '24px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.08) 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="avatar lg" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <span>{getInitials(student.name)}</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                  {student.name}
                </h2>
                <span style={{
                  padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                  background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`,
                  textTransform: 'capitalize',
                }}>
                  ● {statusStyle.label}
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#a5b4fc', marginTop: 3, fontWeight: 600 }}>
                Roll No: {student.rollNumber}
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

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          
          {/* Quick Info Grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14,
            marginBottom: 24, padding: 16, background: 'rgba(255,255,255,0.02)', borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.04)',
          }}>
            <div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                Department
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookOpen size={14} color="#818cf8" /> {student.department}
              </p>
            </div>

            <div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                Semester
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Layers size={14} color="#fbbf24" /> Semester {student.semester}
              </p>
            </div>

            <div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                Blood Group
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Droplet size={14} color="#ef4444" /> {student.bloodGroup || 'Not specified'}
              </p>
            </div>
          </div>

          {/* Student Contact Info */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
              📞 Student Contact Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <Mail size={16} color="#818cf8" />
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Email</p>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, truncate: true }}>{student.email}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <Phone size={16} color="#34d399" />
                <div>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Phone</p>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{student.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Parent Info */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
              👨‍👩‍👦 Parent / Guardian Details
            </h3>
            <div style={{ padding: 16, background: 'rgba(52,211,153,0.04)', borderRadius: 16, border: '1px solid rgba(52,211,153,0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <HeartHandshake size={20} color="#34d399" />
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {student.parentDetails?.name}
                    </p>
                    <p style={{ fontSize: 12, color: '#34d399', fontWeight: 600 }}>
                      Relation: {student.parentDetails?.relation}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                <div style={{ fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Parent Phone</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{student.parentDetails?.phone}</span>
                </div>
                <div style={{ fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Parent Email</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{student.parentDetails?.email || '—'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Address & System Info */}
          <div>
            {student.address && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                  Address
                </p>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: 6, lineHeight: 1.5 }}>
                  <MapPin size={15} color="#818cf8" style={{ marginTop: 2, flexShrink: 0 }} /> {student.address}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 14 }}>
              <span>Created by: {student.createdBy?.name || 'Admin'}</span>
              <span>Joined: {new Date(student.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div style={{ padding: '16px 28px', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'right' }}>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '8px 20px', fontSize: 14 }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
