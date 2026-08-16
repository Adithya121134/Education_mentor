import React, { useState, useEffect, useCallback } from 'react';
import { Search, Users, ShieldCheck, UserX, UserCheck, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import { userAPI } from '../api/auth';
import { useAuth } from '../context/AuthContext';

const ROLE_OPTIONS = ['all', 'student', 'teacher', 'admin'];
const ROLE_COLORS = {
  admin:   { bg: 'rgba(239,68,68,0.15)',   color: '#f87171' },
  teacher: { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24' },
  student: { bg: 'rgba(16,185,129,0.15)', color: '#34d399' },
};
const ROLE_ICONS = { admin: '⚙️', teacher: '👨‍🏫', student: '🎓' };

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [users,   setUsers]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (roleFilter !== 'all') params.role = roleFilter;

      const { data } = await userAPI.getAllUsers(params);
      setUsers(data.users);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      toast.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter]);

  useEffect(() => {
    const delay = setTimeout(fetchUsers, 300);
    return () => clearTimeout(delay);
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      const { data } = await userAPI.updateUserRole(userId, { role: newRole });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role: data.user.role } : u));
      toast.success(`Role updated to ${newRole}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleStatus = async (userId) => {
    setUpdatingId(userId);
    try {
      const { data } = await userAPI.toggleUserStatus(userId);
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, isActive: data.user.isActive } : u));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="page-subtitle">{total} total users registered</p>
        </div>
        <button
          id="btn-refresh-users"
          onClick={fetchUsers}
          className="btn btn-ghost"
          style={{ padding: '10px 18px', fontSize: 14 }}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {/* Search */}
        <div className="input-wrapper" style={{ flex: 1, minWidth: 200 }}>
          <Search className="input-icon-left" size={18} />
          <input
            id="search-users"
            type="text"
            placeholder="Search by name or email…"
            className="form-input has-icon-left"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {/* Role Filter */}
        <select
          id="role-filter"
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="form-input"
          style={{ width: 'auto', minWidth: 120, paddingRight: 36 }}
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r} style={{ background: '#0f1320' }}>
              {r === 'all' ? 'All Roles' : r.charAt(0).toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ borderTopColor: '#6366f1', width: 28, height: 28 }} />
          </div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <Users size={40} style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }} />
            <p>No users found</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="user-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const roleStyle = ROLE_COLORS[u.role] || ROLE_COLORS.student;
                  const isMe = u._id === currentUser?._id;
                  const busy = updatingId === u._id;

                  return (
                    <tr key={u._id}>
                      {/* User */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="avatar" style={{ width: 36, height: 36, borderRadius: 10, fontSize: 13 }}>
                            {u.avatar ? <img src={u.avatar} alt={u.name} /> : getInitials(u.name)}
                          </div>
                          <div>
                            <p style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: 14 }}>
                              {u.name} {isMe && <span style={{ color: '#6366f1', fontSize: 11 }}>(you)</span>}
                            </p>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td>
                        {isMe ? (
                          <span className="role-tag" style={{ background: roleStyle.bg, color: roleStyle.color, border: `1px solid ${roleStyle.color}30` }}>
                            {ROLE_ICONS[u.role]} {u.role}
                          </span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            disabled={busy}
                            style={{
                              background: roleStyle.bg,
                              color: roleStyle.color,
                              border: `1px solid ${roleStyle.color}30`,
                              borderRadius: 20,
                              padding: '3px 10px',
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: 'pointer',
                              outline: 'none',
                              textTransform: 'capitalize',
                            }}
                          >
                            {['student', 'teacher', 'admin'].map((r) => (
                              <option key={r} value={r} style={{ background: '#0f1320', color: 'white' }}>
                                {ROLE_ICONS[r]} {r}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>

                      {/* Status */}
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: u.isActive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                          color: u.isActive ? '#34d399' : '#f87171',
                          border: `1px solid ${u.isActive ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
                        }}>
                          {u.isActive ? '● Active' : '● Inactive'}
                        </span>
                      </td>

                      {/* Joined */}
                      <td style={{ fontSize: 13 }}>
                        {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>

                      {/* Actions */}
                      <td>
                        {!isMe && (
                          <button
                            onClick={() => handleToggleStatus(u._id)}
                            disabled={busy}
                            className={`btn ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                            style={{ padding: '6px 14px', fontSize: 12 }}
                            title={u.isActive ? 'Deactivate user' : 'Activate user'}
                          >
                            {busy ? (
                              <div className="spinner" style={{ width: 14, height: 14 }} />
                            ) : u.isActive ? (
                              <><UserX size={14} /> Deactivate</>
                            ) : (
                              <><UserCheck size={14} /> Activate</>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn btn-ghost"
              style={{ padding: '6px 12px' }}
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Page {page} of {pages}</span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="btn btn-ghost"
              style={{ padding: '6px 12px' }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
