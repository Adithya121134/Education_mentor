import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserPlus, Search, Filter, RefreshCw, Eye, Edit2, Trash2,
  BookOpen, Briefcase, CheckCircle2, ChevronLeft, ChevronRight, AlertTriangle, Award, Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import TeacherModal from '../components/TeacherModal';
import { teacherAPI } from '../api/teachers';
import { DEPARTMENTS } from '../api/students';
import { useAuth } from '../context/AuthContext';

const STATUS_CONFIG = {
  active:   { label: 'Active',   bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  inactive: { label: 'Inactive', bg: 'rgba(239,68,68,0.12)',  color: '#f87171', border: 'rgba(239,68,68,0.25)' },
  on_leave: { label: 'On Leave', bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function TeachersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Admin-only management check
  const isAdmin = user?.role === 'admin';

  // Data states
  const [teachers, setTeachers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, byDepartment: [] });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete dialog state
  const [deletingTeacher, setDeletingTeacher] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Teachers API
  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (departmentFilter !== 'all') params.department = departmentFilter;
      if (statusFilter !== 'all') params.status = statusFilter;

      const { data } = await teacherAPI.getAll(params);
      setTeachers(data.teachers);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      toast.error('Failed to load faculty records.');
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentFilter, statusFilter]);

  const fetchStats = async () => {
    try {
      const { data } = await teacherAPI.getStats();
      setStats(data.stats);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    const delay = setTimeout(fetchTeachers, 300);
    return () => clearTimeout(delay);
  }, [fetchTeachers]);

  useEffect(() => {
    fetchStats();
  }, []);

  // Save / Update Teacher handler
  const handleSaveTeacher = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingTeacher) {
        await teacherAPI.update(editingTeacher._id, formData);
        toast.success('Teacher record updated! ✏️');
      } else {
        await teacherAPI.create(formData);
        toast.success('New faculty member added! 🎉');
      }
      setIsModalOpen(false);
      setEditingTeacher(null);
      fetchTeachers();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save teacher record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Teacher handler
  const handleDeleteTeacher = async () => {
    if (!deletingTeacher) return;
    setIsDeleting(true);
    try {
      await teacherAPI.delete(deletingTeacher._id);
      toast.success(`Teacher '${deletingTeacher.name}' deleted.`);
      setDeletingTeacher(null);
      fetchTeachers();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete teacher.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Faculty Directory</h1>
          <p className="page-subtitle">Module 3 · Manage teachers, designations, qualifications, & courses</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => { fetchTeachers(); fetchStats(); }}
            className="btn btn-ghost"
            style={{ padding: '10px 16px', fontSize: 14 }}
          >
            <RefreshCw size={15} /> Refresh
          </button>

          {isAdmin && (
            <button
              onClick={() => { setEditingTeacher(null); setIsModalOpen(true); }}
              className="btn btn-primary"
              style={{ padding: '10px 20px', fontSize: 14, width: 'auto' }}
            >
              <UserPlus size={18} /> Add Teacher
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Faculty', value: stats.total || total, icon: <Users size={20} />, color: '#fbbf24' },
          { label: 'Active Teachers', value: stats.active || 0, icon: <CheckCircle2 size={20} />, color: '#10b981' },
          { label: 'Departments Covered', value: stats.byDepartment?.length || 0, icon: <BookOpen size={20} />, color: '#8b5cf6' },
          { label: 'On Leave', value: stats.onLeave || 0, icon: <Briefcase size={20} />, color: '#f87171' },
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
            placeholder="Search by name, employee ID, email, or designation..."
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

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="form-input"
          style={{ width: 'auto', minWidth: 130, paddingRight: 32, background: '#0f1320' }}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="on_leave">On Leave</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
            <div className="spinner" style={{ borderTopColor: '#fbbf24', width: 32, height: 32 }} />
          </div>
        ) : teachers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <Users size={48} style={{ opacity: 0.3, display: 'block', margin: '0 auto 16px' }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>No Faculty Members Found</p>
            <p style={{ fontSize: 14 }}>Try adjusting your search query or department filters.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="user-table">
              <thead>
                <tr>
                  <th>EMP ID</th>
                  <th>Faculty Member</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Qualification / Exp</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => {
                  const statusStyle = STATUS_CONFIG[t.status] || STATUS_CONFIG.active;

                  return (
                    <tr key={t._id}>
                      {/* Employee ID */}
                      <td style={{ fontWeight: 700, color: '#fbbf24', fontSize: 13, fontFamily: 'monospace' }}>
                        {t.employeeId}
                      </td>

                      {/* Faculty Info */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className="avatar" style={{ width: 38, height: 38, borderRadius: 10, fontSize: 13, background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                            <span>{getInitials(t.name)}</span>
                          </div>
                          <div>
                            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                              {t.name}
                            </p>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Designation */}
                      <td>
                        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
                          {t.designation}
                        </span>
                      </td>

                      {/* Department */}
                      <td>
                        <span style={{
                          fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 8,
                          background: 'rgba(245,158,11,0.1)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)',
                        }}>
                          {t.department}
                        </span>
                      </td>

                      {/* Qualification & Experience */}
                      <td>
                        <div>
                          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t.qualification || '—'}</p>
                          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.experienceYears} yrs experience</p>
                        </div>
                      </td>

                      {/* Status */}
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: statusStyle.bg, color: statusStyle.color, border: `1px solid ${statusStyle.border}`,
                        }}>
                          ● {statusStyle.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {/* View Profile */}
                          <button
                            onClick={() => navigate(`/teachers/${t._id}`)}
                            className="btn btn-ghost"
                            style={{ padding: 8, borderRadius: 8 }}
                            title="View teacher profile & courses"
                          >
                            <Eye size={16} />
                          </button>

                          {/* Edit (Admin only) */}
                          {isAdmin && (
                            <button
                              onClick={() => { setEditingTeacher(t); setIsModalOpen(true); }}
                              className="btn btn-ghost"
                              style={{ padding: 8, borderRadius: 8, color: '#fbbf24' }}
                              title="Edit teacher profile"
                            >
                              <Edit2 size={16} />
                            </button>
                          )}

                          {/* Delete (Admin only) */}
                          {isAdmin && (
                            <button
                              onClick={() => setDeletingTeacher(t)}
                              className="btn btn-ghost"
                              style={{ padding: 8, borderRadius: 8, color: '#f87171' }}
                              title="Delete teacher record"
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
              Showing {teachers.length} of {total} faculty members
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

      {/* Add / Edit Teacher Modal */}
      <TeacherModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingTeacher(null); }}
        onSave={handleSaveTeacher}
        teacher={editingTeacher}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      {deletingTeacher && (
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
              Delete Teacher Record?
            </h3>
            <p style={{ fontSize: 14, textAlign: 'center', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{deletingTeacher.name}</strong> ({deletingTeacher.employeeId})? This will also unassign them from all assigned courses.
            </p>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setDeletingTeacher(null)} className="btn btn-ghost" style={{ flex: 1 }} disabled={isDeleting}>
                Cancel
              </button>
              <button onClick={handleDeleteTeacher} className="btn btn-danger" style={{ flex: 1 }} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete Teacher'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
