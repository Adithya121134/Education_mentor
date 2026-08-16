import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, BookOpen, Layers, Award, UserCheck, Plus, FileText, Download, ExternalLink, Trash2, Edit2, User, Video, FileCode, Paperclip
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import CourseModal from '../components/CourseModal';
import MaterialModal from '../components/MaterialModal';
import { courseAPI, MATERIAL_TYPES } from '../api/courses';
import { teacherAPI } from '../api/teachers';
import { useAuth } from '../context/AuthContext';

const TYPE_ICONS = {
  pdf:        <FileText size={18} color="#ef4444" />,
  notes:      <FileCode size={18} color="#fbbf24" />,
  video:      <Video size={18} color="#6366f1" />,
  assignment: <Paperclip size={18} color="#10b981" />,
  other:      <ExternalLink size={18} color="#06b6d4" />,
};

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  const [course, setCourse] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCourse = async () => {
    setLoading(true);
    try {
      const { data } = await courseAPI.getById(id);
      setCourse(data.course);
    } catch (err) {
      toast.error('Course not found.');
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const { data } = await teacherAPI.getAll({ limit: 100, status: 'active' });
      setTeachers(data.teachers);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    fetchCourse();
    if (canManage) fetchTeachers();
  }, [id]);

  const handleUpdateCourse = async (formData) => {
    setIsSubmitting(true);
    try {
      const { data } = await courseAPI.update(id, formData);
      setCourse(data.course);
      toast.success('Course details updated! ✏️');
      setIsEditModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignTeacher = async (teacherId) => {
    try {
      const { data } = await courseAPI.assignTeacher(id, teacherId || null);
      setCourse(data.course);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed.');
    }
  };

  const handleAddMaterial = async (materialData) => {
    setIsSubmitting(true);
    try {
      const { data } = await courseAPI.addMaterial(id, materialData);
      setCourse((prev) => ({ ...prev, materials: data.materials }));
      toast.success('Study material attached! 📎');
      setIsMaterialModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMaterial = async (matId) => {
    try {
      const { data } = await courseAPI.deleteMaterial(id, matId);
      setCourse((prev) => ({ ...prev, materials: data.materials }));
      toast.success('Study material removed.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner" style={{ borderTopColor: '#06b6d4', width: 36, height: 36 }} />
        </div>
      </DashboardLayout>
    );
  }

  if (!course) return null;

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 880 }}>
        {/* Back Link */}
        <div style={{ marginBottom: 20 }}>
          <Link to="/courses" className="link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <ArrowLeft size={16} /> Back to Course Directory
          </Link>
        </div>

        {/* Course Header Banner */}
        <div className="glass-card" style={{ padding: 32, marginBottom: 24, background: 'linear-gradient(135deg, rgba(6,182,212,0.12) 0%, rgba(99,102,241,0.08) 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#06b6d4', fontFamily: 'monospace', letterSpacing: '0.5px' }}>
                  {course.courseCode}
                </span>
                <span style={{
                  padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                  background: course.status === 'active' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                  color: course.status === 'active' ? '#34d399' : '#f87171',
                }}>
                  ● {course.status}
                </span>
              </div>

              <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {course.title}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <BookOpen size={14} color="#06b6d4" /> {course.department}
                </span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={14} color="#fbbf24" /> Semester {course.semester}
                </span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Award size={14} color="#818cf8" /> {course.credits} Academic Credits
                </span>
              </div>
            </div>

            {canManage && (
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="btn btn-primary"
                style={{ padding: '10px 20px', fontSize: 14, width: 'auto' }}
              >
                <Edit2 size={16} /> Edit Course
              </button>
            )}
          </div>

          {course.description && (
            <p style={{ marginTop: 20, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
              {course.description}
            </p>
          )}
        </div>

        {/* Course Info & Instructor Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 }}>
          {/* Assigned Faculty Card */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>
              👨‍🏫 Assigned Course Instructor
            </h3>

            {course.assignedTeacher ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <div className="avatar" style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #f59e0b, #d97706)', fontSize: 16 }}>
                    <span>{course.assignedTeacher.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}</span>
                  </div>
                  <div>
                    <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {course.assignedTeacher.name}
                    </h4>
                    <p style={{ fontSize: 12, color: '#fbbf24', fontWeight: 600 }}>
                      {course.assignedTeacher.designation} · {course.assignedTeacher.employeeId}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{course.assignedTeacher.email}</p>
                  </div>
                </div>

                {canManage && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 14 }}>
                    <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      Change Instructor Assignment:
                    </label>
                    <select
                      value={course.assignedTeacher._id}
                      onChange={(e) => handleAssignTeacher(e.target.value)}
                      className="form-input"
                      style={{ background: '#0f1320', fontSize: 13 }}
                    >
                      <option value="">Unassign Instructor</option>
                      {teachers.map((t) => (
                        <option key={t._id} value={t._id}>{t.name} ({t.employeeId})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)' }}>
                  <User size={36} style={{ opacity: 0.3, marginBottom: 8 }} />
                  <p style={{ fontSize: 14 }}>No instructor assigned to this course yet.</p>
                </div>

                {canManage && (
                  <div style={{ marginTop: 12 }}>
                    <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      Assign a Teacher:
                    </label>
                    <select
                      value=""
                      onChange={(e) => handleAssignTeacher(e.target.value)}
                      className="form-input"
                      style={{ background: '#0f1320', fontSize: 13 }}
                    >
                      <option value="">Select Instructor...</option>
                      {teachers.map((t) => (
                        <option key={t._id} value={t._id}>{t.name} ({t.employeeId})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>
              📊 Course Overview
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ padding: 14, background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Study Materials</p>
                <p style={{ fontSize: 24, fontWeight: 700, color: '#a5b4fc', fontFamily: 'Outfit, sans-serif' }}>
                  {course.materials?.length || 0}
                </p>
              </div>

              <div style={{ padding: 14, background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Credits</p>
                <p style={{ fontSize: 24, fontWeight: 700, color: '#818cf8', fontFamily: 'Outfit, sans-serif' }}>
                  {course.credits} Cr
                </p>
              </div>
            </div>

            <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
              Created: {new Date(course.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Study Materials Hub Section */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                📁 Study Materials & Resources
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Access lecture notes, slides, video recordings, and assignments for this course
              </p>
            </div>

            {canManage && (
              <button
                onClick={() => setIsMaterialModalOpen(true)}
                className="btn btn-primary"
                style={{ padding: '8px 16px', fontSize: 13, width: 'auto' }}
              >
                <Plus size={16} /> Add Material
              </button>
            )}
          </div>

          {!course.materials || course.materials.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 16 }}>
              <FileText size={40} style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }} />
              <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)' }}>No Study Materials Uploaded Yet</p>
              {canManage && (
                <p style={{ fontSize: 13, marginTop: 4 }}>Click "Add Material" above to attach lecture documents or video links.</p>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {course.materials.map((mat) => (
                <div
                  key={mat._id}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 18px', background: 'rgba(255,255,255,0.03)', borderRadius: 14,
                    border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {TYPE_ICONS[mat.type] || <FileText size={18} color="#818cf8" />}
                    </div>
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {mat.title}
                      </h4>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        <span style={{ textTransform: 'uppercase', fontWeight: 700, color: '#a5b4fc', fontSize: 11 }}>{mat.type}</span>
                        {mat.fileSize && ` · ${mat.fileSize}`}
                        {` · Added ${new Date(mat.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <a
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                      style={{ padding: '8px 14px', fontSize: 13, textDecoration: 'none' }}
                    >
                      <ExternalLink size={15} /> Open Link
                    </a>

                    {canManage && (
                      <button
                        onClick={() => handleDeleteMaterial(mat._id)}
                        className="btn btn-ghost"
                        style={{ padding: 8, color: '#f87171' }}
                        title="Delete material item"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Course Modal */}
      <CourseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleUpdateCourse}
        course={course}
        isSubmitting={isSubmitting}
      />

      {/* Add Study Material Modal */}
      <MaterialModal
        isOpen={isMaterialModalOpen}
        onClose={() => setIsMaterialModalOpen(false)}
        onSave={handleAddMaterial}
        isSubmitting={isSubmitting}
      />
    </DashboardLayout>
  );
}
