import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, GraduationCap, Briefcase, BookOpen, ShieldCheck, Plus, BarChart3, Edit2, Trash2, ArrowRight, Building, Award, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import DepartmentModal from '../components/DepartmentModal';
import { useAuth } from '../context/AuthContext';
import { departmentAPI } from '../api/departments';
import { reportAPI } from '../api/reports';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Data states
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({ totalStudents: 120, totalTeachers: 18, totalCourses: 24, avgAttendance: 88.4 });
  const [loading, setLoading] = useState(true);

  // Department Modal
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDepartments = async () => {
    try {
      const { data } = await departmentAPI.getAll();
      setDepartments(data.departments);
    } catch (err) {
      setDepartments([]);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await reportAPI.getInstitutional();
      setStats(data.overview);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchDepartments(), fetchStats()]).finally(() => setLoading(false));
  }, []);

  const handleSaveDepartment = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingDept) {
        await departmentAPI.update(editingDept._id, formData);
        toast.success('Department updated! ✏️');
      } else {
        await departmentAPI.create(formData);
        toast.success('New department created! 🏢');
      }
      setIsDeptModalOpen(false);
      setEditingDept(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save department.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDepartment = async (id, name) => {
    if (!window.confirm(`Delete department ${name}?`)) return;
    try {
      await departmentAPI.delete(id);
      toast.success('Department deleted.');
      fetchDepartments();
    } catch (err) {
      toast.error('Failed to delete department.');
    }
  };

  return (
    <DashboardLayout>
      {/* Welcome Banner */}
      <div
        className="glass-card"
        style={{
          padding: 32, marginBottom: 28,
          background: 'linear-gradient(135deg, rgba(239,68,68,0.18) 0%, rgba(185,28,28,0.1) 100%)',
          border: '1px solid rgba(239,68,68,0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div className="avatar lg" style={{ width: 72, height: 72, fontSize: 24, borderRadius: 20, background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
              <span>{user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <span className="role-tag" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', fontSize: 11 }}>
                  ⚙️ System Administration Portal
                </span>
                <span style={{ fontSize: 12, color: '#f87171', fontWeight: 600 }}>Superuser Access</span>
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                Welcome, System Admin {user?.name}! 👋
              </h1>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                {user?.email} · System-wide governance, departments, users, & analytics
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/reports')}
            className="btn btn-primary"
            style={{ width: 'auto', padding: '12px 22px', fontSize: 14, background: '#ef4444', borderColor: '#dc2626' }}
          >
            <BarChart3 size={18} /> Launch Institutional Reports
          </button>
        </div>
      </div>

      {/* System Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Students</span>
            <GraduationCap size={20} color="#34d399" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#34d399', fontFamily: 'Outfit, sans-serif' }}>
            {stats.totalStudents}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Registered learners</p>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Faculty / Teachers</span>
            <Briefcase size={20} color="#fbbf24" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#fbbf24', fontFamily: 'Outfit, sans-serif' }}>
            {stats.totalTeachers}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Active instructors</p>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Courses</span>
            <BookOpen size={20} color="#06b6d4" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#06b6d4', fontFamily: 'Outfit, sans-serif' }}>
            {stats.totalCourses}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Curriculum subjects</p>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Departments</span>
            <Building size={20} color="#818cf8" />
          </div>
          <p style={{ fontSize: 32, fontWeight: 800, color: '#818cf8', fontFamily: 'Outfit, sans-serif' }}>
            {departments.length}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Academic divisions</p>
        </div>
      </div>

      {/* Admin Quick Action Hub */}
      <div className="glass-card" style={{ padding: 28, marginBottom: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18, fontFamily: 'Outfit, sans-serif' }}>
          ⚡ Administrative Management Controls
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
          <button onClick={() => navigate('/admin/users')} className="btn btn-ghost" style={{ padding: 16, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Users size={20} color="#f87171" />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Manage Auth Users</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Roles & credentials</span>
          </button>

          <button onClick={() => navigate('/students')} className="btn btn-ghost" style={{ padding: 16, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <GraduationCap size={20} color="#34d399" />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Manage Students</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Enrollment & profiles</span>
          </button>

          <button onClick={() => navigate('/teachers')} className="btn btn-ghost" style={{ padding: 16, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Briefcase size={20} color="#fbbf24" />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Manage Teachers</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Faculty & designations</span>
          </button>

          <button onClick={() => navigate('/courses')} className="btn btn-ghost" style={{ padding: 16, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <BookOpen size={20} color="#06b6d4" />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Manage Courses</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Syllabus & teacher assignments</span>
          </button>

          <button onClick={() => navigate('/reports')} className="btn btn-ghost" style={{ padding: 16, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <BarChart3 size={20} color="#818cf8" />
            <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Reports & Analytics</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>PDF exports & charts</span>
          </button>
        </div>
      </div>

      {/* Academic Departments Management Section */}
      <div className="glass-card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
              🏢 Academic Departments Manager
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Configure department codes, names, HOD assignments, and active status
            </p>
          </div>

          <button
            onClick={() => { setEditingDept(null); setIsDeptModalOpen(true); }}
            className="btn btn-primary"
            style={{ width: 'auto', padding: '9px 18px', fontSize: 13 }}
          >
            <Plus size={16} /> Add Department
          </button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="user-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Department Name</th>
                <th>Head of Department (HOD)</th>
                <th>Focus Area</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d._id}>
                  <td style={{ fontWeight: 700, color: '#818cf8', fontFamily: 'monospace' }}>
                    {d.code}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {d.name}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    👨‍🏫 {d.headOfDepartment || 'To Be Assigned'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {d.description || 'General engineering & research'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        onClick={() => { setEditingDept(d); setIsDeptModalOpen(true); }}
                        className="btn btn-ghost"
                        style={{ padding: 6, color: '#fbbf24' }}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteDepartment(d._id, d.name)}
                        className="btn btn-ghost"
                        style={{ padding: 6, color: '#f87171' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Modal */}
      <DepartmentModal
        isOpen={isDeptModalOpen}
        onClose={() => { setIsDeptModalOpen(false); setEditingDept(null); }}
        onSave={handleSaveDepartment}
        department={editingDept}
        isSubmitting={isSubmitting}
      />
    </DashboardLayout>
  );
}
