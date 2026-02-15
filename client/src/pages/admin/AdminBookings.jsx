import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../api/client';
import { formatDate, formatPrice } from '../../utils/format';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');

  const load = () => {
    const params = {};
    if (date) params.date = date;
    if (status) params.status = status;
    return api.admin.bookings(params).then(setBookings);
  };

  useEffect(() => {
    load().catch(() => toast.error('Failed to load bookings')).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading) return;
    load().catch(() => {});
  }, [date, status]);

  const handleConfirm = async (id) => {
    try {
      await api.admin.confirmBooking(id);
      toast.success('Booking confirmed');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking? Seats will be restored.')) return;
    try {
      await api.admin.cancelBooking(id);
      toast.success('Booking cancelled');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({});
      if (date) params.set('date', date);
      if (status) params.set('status', status);
      const url = `${import.meta.env.VITE_API_URL || ''}/api/admin/bookings/export${params.toString() ? '?' + params.toString() : ''}`;
      const token = localStorage.getItem('token');
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bookings.csv';
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success('CSV downloaded');
    } catch (err) {
      toast.error(err.message || 'Export failed');
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  const statusClass = (s) => (s === 'CONFIRMED' || s === 'COMPLETED' ? 'badge-success' : s === 'CANCELLED' ? 'badge-danger' : 'badge-warning');

  const handleComplete = async (id) => {
    try {
      await api.admin.completeBooking(id);
      toast.success('Booking marked completed. Customer will receive an email.');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed');
    }
  };

  return (
    <>
      <h1 className="page-title">Booking Management</h1>
      <div className="card card-body" style={{ marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Travel date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <button type="button" className="btn btn-ghost" onClick={handleExport}>
          Export CSV
        </button>
      </div>
      <div className="card card-body">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem' }}>Ref</th>
                <th style={{ padding: '0.5rem' }}>Customer</th>
                <th style={{ padding: '0.5rem' }}>Package</th>
                <th style={{ padding: '0.5rem' }}>Travel date</th>
                <th style={{ padding: '0.5rem' }}>People</th>
                <th style={{ padding: '0.5rem' }}>Status</th>
                <th style={{ padding: '0.5rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: '0.5rem' }}>{b.booking_reference}</td>
                  <td style={{ padding: '0.5rem' }}>{b.User?.name}<br /><small style={{ color: 'var(--text-muted)' }}>{b.User?.email} {b.User?.phone}</small></td>
                  <td style={{ padding: '0.5rem' }}>{b.Package?.title}</td>
                  <td style={{ padding: '0.5rem' }}>{formatDate(b.travel_date)}</td>
                  <td style={{ padding: '0.5rem' }}>{b.total_people}</td>
                  <td style={{ padding: '0.5rem' }}><span className={`badge ${statusClass(b.booking_status)}`}>{b.booking_status}</span></td>
                  <td style={{ padding: '0.5rem' }}>
                    {b.booking_status === 'PENDING' && (
                      <>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConfirm(b.id)}>Confirm</button>
                        <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: '0.25rem' }} onClick={() => handleCancel(b.id)}>Cancel</button>
                      </>
                    )}
                    {b.booking_status === 'CANCELLED' && '—'}
                    {b.booking_status === 'CONFIRMED' && (
                      <>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleComplete(b.id)}>Complete</button>
                        <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: '0.25rem' }} onClick={() => handleCancel(b.id)}>Cancel</button>
                      </>
                    )}
                    {b.booking_status === 'COMPLETED' && '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {bookings.length === 0 && <p style={{ color: 'var(--text-muted)', padding: '1rem' }}>No bookings match filters.</p>}
      </div>
    </>
  );
}
