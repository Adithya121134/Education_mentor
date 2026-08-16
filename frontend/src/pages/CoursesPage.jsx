import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Plus, Search, Filter, RefreshCw, Eye, Edit2, Trash2,
  UserCheck, UserX, Layers, Award, FileText, ChevronLeft, ChevronRight, AlertTriangle, User
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import CourseModal from '../components/CourseModal';
import { courseAPI } from '../api/courses';
import { teacherAPI } from '../api/teachers';
import { DEPARTMENTS, SEMESTERS } from '../api/students';
import { useAuth } from '../context/AuthContext';

export default function CoursesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Role check (Admin and Teacher can add/edit/delete/assign)
  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  // Data states
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, assigned: 0, unassigned: 0 });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [teacherFilter, setTeacherFilter] = useState('all');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Courses
  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (departmentFilter !== 'all') params.department = departmentFilter;
      if (semesterFilter !== 'all') params.semester = semesterFilter;
      if (teacherFilter !== 'all') params.assignedTeacher = teacherFilter;

      const { data } = await courseAPI.getAll(params);
      setCourses(data.courses);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      toast.error('Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentFilter, semesterFilter, teacherFilter]);

  // Fetch Teachers & Stats
  const fetchAuxiliary = async () => {
    try {
      const [teachersRes, statsRes] = await Promise.all([
        teacherAPI.getAll({ limit: 100, status: 'active' }),
        courseAPI.getStats(),
      ]);
      setTeachers(teachersRes.data.teachers);
      setStats(statsRes.data.stats);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    const delay = setTimeout(fetchCourses, 300);
    return () => clearTimeout(delay);
  }, [fetchCourses]);

  useEffect(() => {
    fetchAuxiliary();
  }, []);

  // Save Course
  const handleSaveCourse = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingCourse) {
        await courseAPI.update(editingCourse._id, formData);
        toast.success('Course updated successfully! ✏️');
      } else {
        await courseAPI.create(formData);
        toast.success('New course added! 📚');
      }
      setIsModalOpen(false);
      setEditingCourse(null);
      fetchCourses();
      fetchAuxiliary();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Teacher Assignment change
  const handleQuickAssign = async (courseId, teacherId) => {
    try {
      const { data } = await courseAPI.assignTeacher(courseId, teacherId || null);
      setCourses((prev) => prev.map((c) => (c._id === courseId ? { ...c, assignedTeacher: data.course.assignedTeacher } : c)));
      toast.success(data.message);
      fetchAuxiliary();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed.');
    }
  };

  // Delete Course
  const handleDeleteCourse = async () => {
    if (!deletingCourse) return;
    setIsDeleting(true);
    try {
      await courseAPI.delete(deletingCourse._id);
      toast.success(`Course '${deletingCourse.title}' deleted.`);
      setDeletingCourse(null);
      fetchCourses();
      fetchAuxiliary();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete course.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Course Management</h1>
          <p className="page-subtitle">Module 3 · Curriculum design, teacher assignment, & study material hub</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => { fetchCourses(); fetchAuxiliary(); }}
            className="btn btn-ghost"
            style={{ padding: '10px 16px', fontSize: 14 }}
          >
            <RefreshCw size={15} /> Refresh
          </button>

          {canManage && (
            <button
              onClick={() => { setEditingCourse(null); setIsModalOpen(true); }}
              className="btn btn-primary"
              style={{ padding: '10px 20px', fontSize: 14, width: 'auto' }}
            >
              <Plus size={18} /> Add Course
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Courses', value: stats.total || total, icon: <BookOpen size={20} />, color: '#06b6d4' },
          { label: 'Assigned Courses', value: stats.assigned || 0, icon: <UserCheck size={20} />, color: '#10b981' },
          { label: 'Unassigned Courses', value: stats.unassigned || 0, icon: <UserX size={20} />, color: '#f87171' },
          { label: 'Active Status', value: stats.active || 0, icon: <Award size={20} />, color: '#8b5cf6' },
        ].map((card, idx) => (
          <div key={idx} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: `${card.color}15`, border: `1px solid ${card.color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color,
              }}>
                {card.icon}
              </div>
            </div>
            <p style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', marginBottom: 4 }}>
              {card.value}
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{card.label}</p>
          </div>
        ))}
      </div>

      {/* Filters & Search Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div className="input-wrapper" style={{ flex: 1, minWidth: 240 }}>
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            placeholder="Search by course title, code (e.g. CS101), or description..."
            className="form-input has-icon-left"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {/* Department Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Filter size={16} color="var(--text-muted)" />
          <select
            value={departmentFilter}
            onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }}
            className="form-input"
            style={{ width: 'auto', minWidth: 160, paddingRight: 32, background: '#0f1320' }}
          >
            <option value="all">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Semester Filter */}
        <select
          value={semesterFilter}
          onChange={(e) => { setSemesterFilter(e.target.value); setPage(1); }}
          className="form-input"
          style={{ width: 'auto', minWidth: 130, paddingRight: 32, background: '#0f1320' }}
        >
          <option value="all">All Semesters</option>
          {SEMESTERS.map((sem) => (
            <option key={sem} value={sem}>Semester {sem}</option>
          ))}
        </select>

        {/* Teacher Assignment Filter */}
        <select
          value={teacherFilter}
          onChange={(e) => { setTeacherFilter(e.target.value); setPage(1); }}
          className="form-input"
          style={{ width: 'auto', minWidth: 150, paddingRight: 32, background: '#0f1320' }}
        >
          <option value="all">All Faculty Status</option>
          <option value="unassigned">Unassigned Only</option>
          {teachers.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </select>
      </div>

      {/* Courses Data Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
            <div className="spinner" style={{ borderTopColor: '#06b6d4', width: 32, height: 32 }} />
          </div>
        ) : courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <BookOpen size={48} style={{ opacity: 0.3, display: 'block', margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>No Courses Found</p>
            <p style={{ fontSize: 14 }}>Try adjusting your search query or department/semester filters.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="user-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Course Title</th>
                  <th>Department</th>
                  <th>Sem / Credits</th>
                  <th>Assigned Faculty</th>
                  <th>Materials</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    {/* Course Code */}
                    <td style={{ fontWeight: 700, color: '#06b6d4', fontSize: 13, fontFamily: 'monospace' }}>
                      {c.courseCode}
                    </td>

                    {/* Course Title */}
                    <td>
                      <div>
                        <p
                          onClick={() => navigate(`/courses/${c._id}`)}
                          style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14, cursor: 'pointer' }}
                          className="link"
                        >
                          {c.title}
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 260 }}>
                          {c.description || 'No description provided.'}
                        </p>
                      </div>
                    </td>

                    {/* Department */}
                    <td>
                      <span style={{
                        fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 8,
                        background: 'rgba(6,182,212,0.1)', color: '#06b6d4', border: '1px solid rgba(6,182,212,0.2)',
                      }}>
                        {c.department}
                      </span>
                    </td>

                    {/* Semester & Credits */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>
                          Sem {c.semester}
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.credits} Cr</span>
                      </div>
                    </td>

                    {/* Assigned Teacher */}
                    <td>
                      {canManage ? (
                        <select
                          value={c.assignedTeacher?._id || ''}
                          onChange={(e) => handleQuickAssign(c._id, e.target.value)}
                          style={{
                            background: c.assignedTeacher ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                            color: c.assignedTeacher ? '#34d399' : '#f87171',
                            border: `1px solid ${c.assignedTeacher ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
                            borderRadius: 10, padding: '4px 8px', fontSize: 12, fontWeight: 600,
                            cursor: 'pointer', outline: 'none', maxWidth: 180,
                          }}
                        >
                          <option value="" style={{ background: '#0f1320', color: '#f87171' }}>⚠️ Unassigned</option>
                          {teachers.map((t) => (
                            <option key={t._id} value={t._id} style={{ background: '#0f1320', color: 'white' }}>
                              👨‍🏫 {t.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span style={{ fontSize: 13, color: c.assignedTeacher ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {c.assignedTeacher ? `👨‍🏫 ${c.assignedTeacher.name}` : 'Unassigned'}
                        </span>
                      )}
                    </td>

                    {/* Study Materials Badge */}
                    <td>
                      <span
                        onClick={() => navigate(`/courses/${c._id}`)}
                        style={{
                          fontSize: 12, fontWeight: 600, padding: '3px 9px', borderRadius: 12,
                          background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)',
                          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4,
                        }}
                      >
                        <FileText size={13} /> {c.materials?.length || 0} Files
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {/* Open Course Detail & Materials */}
                        <button
                          onClick={() => navigate(`/courses/${c._id}`)}
                          className="btn btn-ghost"
                          style={{ padding: 8, borderRadius: 8 }}
                          title="Open course details & study materials"
                        >
                          <Eye size={16} />
                        </button>

                        {/* Edit Course */}
                        {canManage && (
                          <button
                            onClick={() => { setEditingCourse(c); setIsModalOpen(true); }}
                            className="btn btn-ghost"
                            style={{ padding: 8, borderRadius: 8, color: '#fbbf24' }}
                            title="Edit course settings"
                          >
                            <Edit2 size={16} />
                          </button>
                        )}

                        {/* Delete Course */}
                        {canManage && (
                          <button
                            onClick={() => setDeletingCourse(c)}
                            className="btn btn-ghost"
                            style={{ padding: 8, borderRadius: 8, color: '#f87171' }}
                            title="Delete course"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {pages > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.05)',
          }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Showing {courses.length} of {total} courses
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-ghost"
                style={{ padding: '6px 12px' }}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
                Page {page} of {pages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="btn btn-ghost"
                style={{ padding: '6px 12px' }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Course Modal */}
      <CourseModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingCourse(null); }}
        onSave={handleSaveCourse}
        course={editingCourse}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      {deletingCourse && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 16, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
        }}>
          <div className="glass-card animate-fade-in-scale" style={{ width: '100%', maxWidth: 440, padding: 28, borderRadius: 20 }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.15)',
              border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px', color: '#f87171',
            }}>
              <AlertTriangle size={26} />
            </div>

            <h3 style={{ fontSize: 18, fontWeight: 700, textAlign: 'center', color: 'var(--text-primary)', marginBottom: 8, fontFamily: 'Outfit, sans-serif' }}>
              Delete Course?
            </h3>
            <p style={{ fontSize: 14, textAlign: 'center', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{deletingCourse.title}</strong> ({deletingCourse.courseCode})? All associated study material links will also be removed.
            </p>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setDeletingCourse(null)} className="btn btn-ghost" style={{ flex: 1 }} disabled={isDeleting}>
                Cancel
              </button>
              <button onClick={handleDeleteCourse} className="btn btn-danger" style={{ flex: 1 }} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete Course'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
