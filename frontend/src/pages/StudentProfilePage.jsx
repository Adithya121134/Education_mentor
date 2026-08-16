import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, User, BookOpen, Layers, Mail, Phone, HeartHandshake, Calendar, Droplet, MapPin, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StudentModal from '../components/StudentModal';
import { studentAPI } from '../api/students';
import { useAuth } from '../context/AuthContext';

const STATUS_CONFIG = {
  active:    { label: 'Active',    bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  inactive:  { label: 'Inactive',  bg: 'rgba(239,68,68,0.12)',  color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  graduated: { label: 'Graduated', bg: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: 'rgba(99,102,241,0.25)' },
  suspended: { label: 'Suspended', bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchStudent = async () => {
    setLoading(true);
    try {
      const { data } = await studentAPI.getById(id);
      setStudent(data.student);
    } catch (err) {
      toast.error('Student profile not found.');
      navigate('/students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const handleUpdateStudent = async (formData) => {
    setIsSubmitting(true);
    try {
      const { data } = await studentAPI.update(id, formData);
      setStudent(data.student);
      toast.success('Student profile updated! ✏️');
      setIsEditModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner" style={{ borderTopColor: '#6366f1', width: 36, height: 36 }} />
        </div>
      </DashboardLayout>
    );
  }

  if (!student) return null;

  const statusStyle = STATUS_CONFIG[student.status] || STATUS_CONFIG.active;

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 800 }}>
        {/* Back Link */}
        <div style={{ marginBottom: 20 }}>
          <Link to="/students" className="link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <ArrowLeft size={16} /> Back to Student Directory
          </Link>
        </div>

        {/* Profile Card Header */}
        <div className="glass-card" style={{ padding: 32, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div className="avatar lg" style={{ width: 84, height: 84, fontSize: 28, borderRadius: 24 }}>
                <span>{getInitials(student.name)}</span>
              </div>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                  {student.name}
                </h1>
                <p style={{ fontSize: 14, color: '#a5b4fc', fontWeight: 600, marginTop: 2 }}>
                  Roll Number: <span style={{ fontFamily: 'monospace' }}>{student.rollNumber}</span>
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                  <span style={{
                    padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`,
                  }}>
                    ● {statusStyle.label}
                  </span>
                  <span style={{
                    padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: 'rgba(99,102,241,0.12)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)',
                  }}>
                    {student.department}
                  </span>
                  <span style={{
                    padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)',
                  }}>
                    Semester {student.semester}
                  </span>
                </div>
              </div>
            </div>

            {canManage && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="btn btn-primary"
                style={{ padding: '10px 20px', fontSize: 14, width: 'auto' }}
              >
                <Edit2 size={16} /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          {/* Card 1: Academic & Contact */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>
              🎓 Academic & Contact Info
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email Address</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Mail size={16} color="#818cf8" /> {student.email}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Phone Number</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Phone size={16} color="#34d399" /> {student.phone}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Date of Birth</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Calendar size={16} color="#fbbf24" /> {student.dob ? new Date(student.dob).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not provided'}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Blood Group</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Droplet size={16} color="#ef4444" /> {student.bloodGroup || 'Not provided'}
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Parent / Guardian Details */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>
              👨‍👩‍👦 Parent / Guardian Info
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Parent Name</p>
                <p style={{ fontSize: 15, color: 'var(--text-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <HeartHandshake size={18} color="#34d399" /> {student.parentDetails?.name}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Relationship</p>
                <p style={{ fontSize: 14, color: '#34d399', fontWeight: 600, marginTop: 2 }}>
                  {student.parentDetails?.relation}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Parent Phone</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Phone size={16} color="#34d399" /> {student.parentDetails?.phone}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Parent Email</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Mail size={16} color="#818cf8" /> {student.parentDetails?.email || 'Not provided'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Address Card */}
        {student.address && (
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
              🏠 Residential Address
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <MapPin size={18} color="#818cf8" style={{ marginTop: 2, flexShrink: 0 }} /> {student.address}
            </p>
          </div>
        )}
      </div>

      {/* Edit Student Modal */}
      <StudentModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleUpdateStudent}
        student={student}
        isSubmitting={isSubmitting}
      />
    </DashboardLayout>
  );
}
