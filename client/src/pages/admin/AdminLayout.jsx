import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const nav = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/packages', label: 'Packages' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/users', label: 'Users' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">TravelBook Admin</div>
        <nav className="admin-nav">
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">Admin Portal</div>
          <div className="admin-topbar-user">
            <span className="admin-topbar-name">{user?.name || user?.email}</span>
            <span className="admin-topbar-role">{user?.role}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}>
              Logout
            </button>
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
