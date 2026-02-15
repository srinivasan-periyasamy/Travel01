import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, uploadsUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatDate } from '../utils/format';

export default function PackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [travelDate, setTravelDate] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');

  useEffect(() => {
    api.packages.get(id)
      .then(setPkg)
      .catch(() => toast.error('Package not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const totalPeople = (adults || 0) + (children || 0);
  const canBook = pkg && pkg.is_active && pkg.available_seats >= totalPeople && totalPeople >= 1 && travelDate;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to book');
      navigate('/login');
      return;
    }
    if (!canBook) return;
    setSubmitting(true);
    try {
      await api.bookings.create({
        package_id: pkg.id,
        adults: adults || 1,
        children: children || 0,
        travel_date: travelDate,
        special_request: specialRequest || undefined,
      });
      toast.success('Booking submitted');
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container spinner-wrap">
        <div className="spinner" />
      </div>
    );
  }
  if (!pkg) return null;

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ aspectRatio: '21/9', background: 'var(--bg-input)', overflow: 'hidden' }}>
          {pkg.image_filename ? (
            <img
              src={uploadsUrl(`/uploads/packages/${pkg.image_filename}`)}
              alt={pkg.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No image
            </div>
          )}
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <h1 className="page-title" style={{ marginBottom: 0 }}>{pkg.title}</h1>
            {pkg.discount_percentage > 0 && (
              <span className="badge badge-success">{pkg.discount_percentage}% off</span>
            )}
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            {pkg.location_from} → {pkg.location_to} {pkg.travel_mode && ` • ${pkg.travel_mode}`}
          </p>
          <p style={{ marginBottom: '1rem' }}>{pkg.description}</p>
          {Array.isArray(pkg.itinerary) && pkg.itinerary.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <strong>Itinerary</strong>
              <ul style={{ marginTop: '0.5rem', paddingLeft: '1.25rem' }}>
                {pkg.itinerary.map((item, i) => (
                  <li key={i}>{typeof item === 'string' ? item : item.text || JSON.stringify(item)}</li>
                ))}
              </ul>
            </div>
          )}
          {pkg.hotel_info && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Hotel: {pkg.hotel_info}</p>}
          <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatPrice(pkg.base_price, pkg.discount_percentage)}</p>
          <p style={{ color: 'var(--text-muted)' }}>{pkg.available_seats} seats available</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Book this package</h2>
          {!user ? (
            <p style={{ color: 'var(--text-muted)' }}><Link to="/login">Login</Link> or <Link to="/register">Register</Link> to book.</p>
          ) : (
            <form onSubmit={handleBook}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Adults</label>
                  <input type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value) || 1)} />
                </div>
                <div className="form-group">
                  <label>Children</label>
                  <input type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value) || 0)} />
                </div>
              </div>
              <div className="form-group">
                <label>Travel date</label>
                <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group">
                <label>Special request (optional)</label>
                <textarea value={specialRequest} onChange={(e) => setSpecialRequest(e.target.value)} placeholder="Diet, accessibility, etc." />
              </div>
              {pkg.available_seats < totalPeople && totalPeople > 0 && (
                <p style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Not enough seats. Only {pkg.available_seats} available.</p>
              )}
              <button type="submit" className="btn btn-primary" disabled={!canBook || submitting}>
                {submitting ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Submit Booking'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
