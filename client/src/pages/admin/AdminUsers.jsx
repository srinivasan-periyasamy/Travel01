import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const isSuperAdmin = currentUser?.is_super_admin === true;

  const load = () => api.admin.users().then(setUsers);

  useEffect(() => {
    load().catch(() => toast.error('Failed to load users')).finally(() => setLoading(false));
  }, []);

  const changeRole = async (id, newRole) => {
    try {
      await api.admin.setUserRole(id, newRole);
      toast.success(`Role updated to ${newRole}`);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  const toggleActive = async (id, current) => {
    const is_active = !current;
    try {
      await api.admin.setUserActive(id, is_active);
      toast.success(is_active ? 'User activated' : 'User deactivated');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <>
      <h1 className="page-title">User Management</h1>
      <div className="card card-body">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem' }}>Name</th>
                <th style={{ padding: '0.5rem' }}>Email</th>
                <th style={{ padding: '0.5rem' }}>Phone</th>
                <th style={{ padding: '0.5rem' }}>Role</th>
                <th style={{ padding: '0.5rem' }}>Status</th>
                <th style={{ padding: '0.5rem' }}>Actions</th>
                {isSuperAdmin && <th style={{ padding: '0.5rem' }}>Change role</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: '0.5rem' }}>{u.name}</td>
                  <td style={{ padding: '0.5rem' }}>{u.email}</td>
                  <td style={{ padding: '0.5rem' }}>{u.phone || '—'}</td>
                  <td style={{ padding: '0.5rem' }}><span className="badge badge-muted">{u.role}</span></td>
                  <td style={{ padding: '0.5rem' }}>
                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td style={{ padding: '0.5rem' }}>
                    {u.is_super_admin && <span style={{ color: 'var(--text-muted)' }}>Super admin</span>}
                    {!u.is_super_admin && (
                      <button
                        type="button"
                        className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-primary'}`}
                        onClick={() => toggleActive(u.id, u.is_active)}
                        disabled={u.role === 'admin' && !isSuperAdmin}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                  {isSuperAdmin && (
                    <td style={{ padding: '0.5rem' }}>
                      {!u.is_super_admin && (
                        <select
                          value={u.role}
                          onChange={(e) => changeRole(u.id, e.target.value)}
                          style={{ padding: '0.35rem 0.5rem', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, color: 'var(--text)', fontSize: '0.85rem' }}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      )}
                      {u.is_super_admin && <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
