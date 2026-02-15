import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../api/client';
import { formatDate, formatPrice } from '../../utils/format';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    api.admin.dashboard()
      .then(setData)
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
      </div>
    );
  }
  if (!data) return null;

  const { totalBookings, totalPackages, totalUsers, totalRevenue = 0, upcomingBookings = [], statusSummary } = data;
  const filteredBookings = statusFilter
    ? upcomingBookings.filter((b) => b.booking_status === statusFilter)
    : upcomingBookings;

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Total Users</span>
          <span className="admin-kpi-value">{totalUsers}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Total Bookings</span>
          <span className="admin-kpi-value">{totalBookings}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Total Revenue</span>
          <span className="admin-kpi-value">{formatPrice(totalRevenue)}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Active Packages</span>
          <span className="admin-kpi-value">{totalPackages}</span>
        </div>
      </div>
      {statusSummary && Object.keys(statusSummary).length > 0 && (
        <div className="card card-body admin-section">
          <h3 className="admin-section-title">Status summary</h3>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {Object.entries(statusSummary).map(([status, count]) => (
              <span key={status} className="badge badge-muted">{status}: {count}</span>
            ))}
          </div>
        </div>
      )}
      <div className="card card-body admin-section">
        <div className="admin-section-header">
          <h3 className="admin-section-title">Recent bookings</h3>
          <select
            className="admin-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        {filteredBookings.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Travel date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.booking_reference}</td>
                  <td>{b.User?.name}</td>
                  <td>{b.Package?.title}</td>
                  <td>{formatDate(b.travel_date)}</td>
                  <td><span className={`badge badge-${b.booking_status === 'CONFIRMED' ? 'success' : b.booking_status === 'CANCELLED' ? 'danger' : b.booking_status === 'COMPLETED' ? 'success' : 'warning'}`}>{b.booking_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: 'var(--text-muted)' }}>No upcoming bookings.</p>
        )}
      </div>
    </>
  );
}
