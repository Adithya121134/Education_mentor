import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, User, BookOpen, Mail, Phone, Briefcase, Award, Star, Edit2, ChevronRight, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import TeacherModal from '../components/TeacherModal';
import { teacherAPI } from '../api/teachers';
import { useAuth } from '../context/AuthContext';

const STATUS_CONFIG = {
  active:   { label: 'Active',   bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  inactive: { label: 'Inactive', bg: 'rgba(239,68,68,0.12)',  color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  on_leave: { label: 'On Leave', bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function TeacherProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [teacher, setTeacher] = useState(null);
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTeacher = async () => {
    setLoading(true);
    try {
      const { data } = await teacherAPI.getById(id);
      setTeacher(data.teacher);
      setAssignedCourses(data.assignedCourses || []);
    } catch (err) {
      toast.error('Teacher profile not found.');
      navigate('/teachers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacher();
  }, [id]);

  const handleUpdateTeacher = async (formData) => {
    setIsSubmitting(true);
    try {
      const { data } = await teacherAPI.update(id, formData);
      setTeacher(data.teacher);
      toast.success('Teacher profile updated! ✏️');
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
          <div className="spinner" style={{ borderTopColor: '#fbbf24', width: 36, height: 36 }} />
        </div>
      </DashboardLayout>
    );
  }

  if (!teacher) return null;

  const statusStyle = STATUS_CONFIG[teacher.status] || STATUS_CONFIG.active;

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 840 }}>
        {/* Back Link */}
        <div style={{ marginBottom: 20 }}>
          <Link to="/teachers" className="link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <ArrowLeft size={16} /> Back to Faculty Directory
          </Link>
        </div>

        {/* Profile Card Header */}
        <div className="glass-card" style={{ padding: 32, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div className="avatar lg" style={{ width: 84, height: 84, fontSize: 28, borderRadius: 24, background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                <span>{getInitials(teacher.name)}</span>
              </div>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                  {teacher.name}
                </h1>
                <p style={{ fontSize: 14, color: '#fbbf24', fontWeight: 600, marginTop: 2 }}>
                  {teacher.designation} · <span style={{ fontFamily: 'monospace' }}>{teacher.employeeId}</span>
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
                    background: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)',
                  }}>
                    {teacher.department}
                  </span>
                  <span style={{
                    padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: 'rgba(99,102,241,0.12)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)',
                  }}>
                    {teacher.experienceYears} Years Exp.
                  </span>
                </div>
              </div>
            </div>

            {isAdmin && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="btn btn-primary"
                style={{ padding: '10px 20px', fontSize: 14, width: 'auto' }}
              >
                <Edit2 size={16} /> Edit Faculty
              </button>
            )}
          </div>
        </div>

        {/* Credentials & Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          {/* Contact Details */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>
              📞 Contact & Credentials
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email Address</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Mail size={16} color="#fbbf24" /> {teacher.email}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Phone Number</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Phone size={16} color="#34d399" /> {teacher.phone}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Highest Qualification</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Award size={16} color="#818cf8" /> {teacher.qualification || 'Not specified'}
                </p>
              </div>

              <div>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Specialization Area</p>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <Star size={16} color="#06b6d4" /> {teacher.specialization || 'General Faculty'}
                </p>
              </div>
            </div>
          </div>

          {/* Assigned Courses Summary */}
          <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                📚 Assigned Courses ({assignedCourses.length})
              </h3>
            </div>

            {assignedCourses.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
                <BookOpen size={36} style={{ opacity: 0.3, marginBottom: 8 }} />
                <p style={{ fontSize: 13 }}>No courses currently assigned</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, overflowY: 'auto' }}>
                {assignedCourses.map((c) => (
                  <div
                    key={c._id}
                    onClick={() => navigate(`/courses/${c._id}`)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 12,
                      border: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#818cf8', fontFamily: 'monospace' }}>
                        {c.courseCode}
                      </span>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginTop: 2 }}>
                        {c.title}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        Sem {c.semester} · {c.credits} Credits · {c.materials?.length || 0} Materials
                      </p>
                    </div>
                    <ChevronRight size={16} color="var(--text-muted)" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Teacher Modal */}
      <TeacherModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleUpdateTeacher}
        teacher={teacher}
        isSubmitting={isSubmitting}
      />
    </DashboardLayout>
  );
}
