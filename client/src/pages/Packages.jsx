import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, uploadsUrl } from '../api/client';
import { formatPrice } from '../utils/format';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.packages.list()
      .then(setPackages)
      .catch(() => toast.error('Failed to load packages'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container spinner-wrap">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Travel Packages</h1>
      <div className="grid grid-3">
        {packages.map((pkg) => (
          <Link key={pkg.id} to={`/packages/${pkg.id}`} className="package-card">
            <div className="card">
              <div className="package-card-image">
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
                {pkg.discount_percentage > 0 && (
                  <span className="discount-badge">{pkg.discount_percentage}% off</span>
                )}
              </div>
              <div className="card-body">
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>{pkg.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  {pkg.location_from} → {pkg.location_to}
                </p>
                <p style={{ fontWeight: 600, fontSize: '1.05rem' }}>{formatPrice(pkg.base_price, pkg.discount_percentage)}</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{pkg.available_seats} seats left</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {packages.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No packages available.</p>
      )}
    </div>
  );
}
