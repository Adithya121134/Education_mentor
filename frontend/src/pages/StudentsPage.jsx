import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserPlus, Search, Filter, RefreshCw, Eye, Edit2, Trash2,
  BookOpen, Layers, CheckCircle2, ChevronLeft, ChevronRight, AlertTriangle, Shield
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StudentModal from '../components/StudentModal';
import StudentDetailModal from '../components/StudentDetailModal';
import { studentAPI, DEPARTMENTS, SEMESTERS } from '../api/students';
import { useAuth } from '../context/AuthContext';

const STATUS_CONFIG = {
  active:    { label: 'Active',    bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  inactive:  { label: 'Inactive',  bg: 'rgba(239,68,68,0.12)',  color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  graduated: { label: 'Graduated', bg: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: 'rgba(99,102,241,0.25)' },
  suspended: { label: 'Suspended', bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function StudentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Role permissions check (Admin and Teacher can edit/add/delete)
  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  // Data states
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, byDepartment: [], bySemester: [] });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [semesterFilter, setSemesterFilter] = useState('all');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete dialog state
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Students API
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (departmentFilter !== 'all') params.department = departmentFilter;
      if (semesterFilter !== 'all') params.semester = semesterFilter;

      const { data } = await studentAPI.getAll(params);
      setStudents(data.students);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      toast.error('Failed to load student records.');
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentFilter, semesterFilter]);

  // Fetch Summary Stats
  const fetchStats = async () => {
    try {
      const { data } = await studentAPI.getStats();
      setStats(data.stats);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    const delay = setTimeout(fetchStudents, 300);
    return () => clearTimeout(delay);
  }, [fetchStudents]);

  useEffect(() => {
    fetchStats();
  }, []);

  // Save / Update Student handler
  const handleSaveStudent = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingStudent) {
        await studentAPI.update(editingStudent._id, formData);
        toast.success('Student record updated! ✏️');
      } else {
        await studentAPI.create(formData);
        toast.success('New student added successfully! 🎉');
      }
      setIsModalOpen(false);
      setEditingStudent(null);
      fetchStudents();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save student record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Student handler
  const handleDeleteStudent = async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);
    try {
      await studentAPI.delete(deletingStudent._id);
      toast.success(`Student '${deletingStudent.name}' deleted.`);
      setDeletingStudent(null);
      fetchStudents();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete student.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Student Directory</h1>
          <p className="page-subtitle">Module 2 · Manage student profiles, departments, & parent details</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => { fetchStudents(); fetchStats(); }}
            className="btn btn-ghost"
            style={{ padding: '10px 16px', fontSize: 14 }}
          >
            <RefreshCw size={15} /> Refresh
          </button>

          {canManage && (
            <button
              onClick={() => { setEditingStudent(null); setIsModalOpen(true); }}
              className="btn btn-primary"
              style={{ padding: '10px 20px', fontSize: 14, width: 'auto' }}
            >
              <UserPlus size={18} /> Add Student
            </button>
          )}
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Students', value: stats.total || total, icon: <Users size={20} />, color: '#6366f1' },
          { label: 'Active Enrolled', value: stats.active || 0, icon: <CheckCircle2 size={20} />, color: '#10b981' },
          { label: 'Departments', value: DEPARTMENTS.length, icon: <BookOpen size={20} />, color: '#8b5cf6' },
          { label: 'Semesters Covered', value: '1 – 8', icon: <Layers size={20} />, color: '#06b6d4' },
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

      {/* Filter & Search Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div className="input-wrapper" style={{ flex: 1, minWidth: 240 }}>
          <Search className="input-icon-left" size={18} />
          <input
            type="text"
            placeholder="Search by name, roll no, email, or phone..."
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
          style={{ width: 'auto', minWidth: 140, paddingRight: 32, background: '#0f1320' }}
        >
          <option value="all">All Semesters</option>
          {SEMESTERS.map((sem) => (
            <option key={sem} value={sem}>Semester {sem}</option>
          ))}
        </select>
      </div>

      {/* Data Table Card */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
            <div className="spinner" style={{ borderTopColor: '#6366f1', width: 32, height: 32 }} />
          </div>
        ) : students.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <Users size={48} style={{ opacity: 0.3, display: 'block', margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>No Students Found</p>
            <p style={{ fontSize: 14 }}>Try adjusting your search query or department/semester filters.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="user-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Parent / Guardian</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => {
                  const statusStyle = STATUS_CONFIG[st.status] || STATUS_CONFIG.active;

                  return (
                    <tr key={st._id}>
                      {/* Roll Number */}
                      <td style={{ fontWeight: 700, color: '#a5b4fc', fontSize: 13, fontFamily: 'monospace' }}>
                        {st.rollNumber}
                      </td>

                      {/* Student Info */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className="avatar" style={{ width: 38, height: 38, borderRadius: 10, fontSize: 13 }}>
                            <span>{getInitials(st.name)}</span>
                          </div>
                          <div>
                            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                              {st.name}
                            </p>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{st.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td>
                        <span style={{
                          fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 8,
                          background: 'rgba(99,102,241,0.1)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)',
                        }}>
                          {st.department}
                        </span>
                      </td>

                      {/* Semester */}
                      <td>
                        <span style={{
                          fontSize: 12, fontWeight: 600, padding: '3px 9px', borderRadius: 6,
                          background: 'rgba(245,158,11,0.1)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)',
                        }}>
                          Sem {st.semester}
                        </span>
                      </td>

                      {/* Parent / Guardian */}
                      <td>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
                            {st.parentDetails?.name || '—'}
                          </p>
                          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {st.parentDetails?.relation} · {st.parentDetails?.phone}
                          </p>
                        </div>
                      </td>

                      {/* Status */}
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`,
                          textTransform: 'capitalize',
                        }}>
                          ● {statusStyle.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {/* View Profile */}
                          <button
                            onClick={() => setViewingStudent(st)}
                            className="btn btn-ghost"
                            style={{ padding: 8, borderRadius: 8 }}
                            title="View student profile"
                          >
                            <Eye size={16} />
                          </button>

                          {/* Edit (Admin/Teacher only) */}
                          {canManage && (
                            <button
                              onClick={() => { setEditingStudent(st); setIsModalOpen(true); }}
                              className="btn btn-ghost"
                              style={{ padding: 8, borderRadius: 8, color: '#fbbf24' }}
                              title="Edit student record"
                            >
                              <Edit2 size={16} />
                            </button>
                          )}

                          {/* Delete (Admin/Teacher only) */}
                          {canManage && (
                            <button
                              onClick={() => setDeletingStudent(st)}
                              className="btn btn-ghost"
                              style={{ padding: 8, borderRadius: 8, color: '#f87171' }}
                              title="Delete student record"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
              Showing {students.length} of {total} records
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

      {/* Add / Edit Student Modal */}
      <StudentModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingStudent(null); }}
        onSave={handleSaveStudent}
        student={editingStudent}
        isSubmitting={isSubmitting}
      />

      {/* Detail View Modal */}
      <StudentDetailModal
        isOpen={!!viewingStudent}
        onClose={() => setViewingStudent(null)}
        student={viewingStudent}
      />

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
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
              Delete Student Record?
            </h3>
            <p style={{ fontSize: 14, textAlign: 'center', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
              Are you sure you want to permanently delete <strong style={{ color: 'var(--text-primary)' }}>{deletingStudent.name}</strong> ({deletingStudent.rollNumber})? This action cannot be undone.
            </p>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setDeletingStudent(null)}
                className="btn btn-ghost"
                style={{ flex: 1 }}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteStudent}
                className="btn btn-danger"
                style={{ flex: 1 }}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
