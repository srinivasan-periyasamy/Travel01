import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api, uploadsUrl } from '../api/client';
import { formatPrice, formatDate } from '../utils/format';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.bookings.my()
      .then(setBookings)
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container spinner-wrap">
        <div className="spinner" />
      </div>
    );
  }

  const statusClass = (s) => {
    if (s === 'CONFIRMED' || s === 'COMPLETED') return 'badge-success';
    if (s === 'CANCELLED') return 'badge-danger';
    return 'badge-warning';
  };

  return (
    <div className="container">
      <h1 className="page-title">My Bookings</h1>
      <div className="grid grid-2">
        {bookings.map((b) => (
          <div key={b.id} className="card">
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontWeight: 600 }}>{b.booking_reference}</span>
                <span className={`badge ${statusClass(b.booking_status)}`}>{b.booking_status}</span>
              </div>
              <p style={{ marginTop: '0.5rem', marginBottom: 0 }}>{b.Package?.title}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {formatDate(b.travel_date)} • {b.total_people} people
              </p>
              <p style={{ fontSize: '0.9rem' }}>{formatPrice(b.Package?.base_price, b.Package?.discount_percentage)}</p>
            </div>
          </div>
        ))}
      </div>
      {bookings.length === 0 && (
        <p style={{ color: 'var(--text-muted)' }}>You have no bookings yet.</p>
      )}
    </div>
  );
}
