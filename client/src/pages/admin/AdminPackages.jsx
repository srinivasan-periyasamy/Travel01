import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api, uploadsUrl } from '../../api/client';
import { formatPrice, formatDate } from '../../utils/format';

export default function AdminPackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', location_from: '', location_to: '', description: '', itinerary: [], travel_mode: '', hotel_info: '', base_price: '', discount_percentage: 0, max_seats: '', is_active: true });
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.admin.packages.list().then(setPackages);

  useEffect(() => {
    load().catch(() => toast.error('Failed to load packages')).finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm({ title: '', location_from: '', location_to: '', description: '', itinerary: [], travel_mode: '', hotel_info: '', base_price: '', discount_percentage: 0, max_seats: '', is_active: true });
    setEditing(null);
    setImagePreview(null);
  };

  const handleAddItinerary = () => {
    setForm((f) => ({ ...f, itinerary: [...(f.itinerary || []), ''] }));
  };
  const handleItineraryChange = (i, v) => {
    setForm((f) => {
      const arr = [...(f.itinerary || [])];
      arr[i] = v;
      return { ...f, itinerary: arr };
    });
  };
  const handleRemoveItinerary = (i) => {
    setForm((f) => ({ ...f, itinerary: (f.itinerary || []).filter((_, j) => j !== i) }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setImagePreview(URL.createObjectURL(file));
    else setImagePreview(null);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'itinerary') fd.append(k, JSON.stringify(v || []));
        else if (v !== '' && v !== undefined) fd.append(k, v);
      });
      const file = e.target.image?.files?.[0];
      if (file) fd.append('image', file);
      await api.admin.packages.create(fd);
      toast.success('Package created');
      resetForm();
      load();
    } catch (err) {
      toast.error(err.message || 'Create failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'itinerary') fd.append(k, JSON.stringify(v || []));
        else if (v !== '' && v !== undefined) fd.append(k, v);
      });
      const file = e.target.image?.files?.[0];
      if (file) fd.append('image', file);
      await api.admin.packages.update(editing.id, fd);
      toast.success('Package updated');
      resetForm();
      load();
    } catch (err) {
      toast.error(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (pkg) => {
    setEditing(pkg);
    setForm({
      title: pkg.title,
      location_from: pkg.location_from,
      location_to: pkg.location_to,
      description: pkg.description || '',
      itinerary: Array.isArray(pkg.itinerary) ? pkg.itinerary : [],
      travel_mode: pkg.travel_mode || '',
      hotel_info: pkg.hotel_info || '',
      base_price: pkg.base_price ?? '',
      discount_percentage: pkg.discount_percentage ?? 0,
      max_seats: pkg.max_seats ?? '',
      is_active: pkg.is_active !== false,
    });
    setImagePreview(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this package?')) return;
    try {
      await api.admin.packages.delete(id);
      toast.success('Package deleted');
      load();
      if (editing?.id === id) resetForm();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <>
      <h1 className="page-title">Package Management</h1>

      <div className="card card-body" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>{editing ? 'Edit package' : 'Add package'}</h3>
        <form onSubmit={editing ? handleUpdate : handleCreate}>
          <div className="form-group">
            <label>Image (jpg, png, webp, max 5MB)</label>
            <input type="file" name="image" accept=".jpg,.jpeg,.png,.webp" onChange={handleImageChange} />
            {imagePreview && <img src={imagePreview} alt="Preview" style={{ marginTop: '0.5rem', maxWidth: 200, borderRadius: 8 }} />}
            {editing?.image_filename && !imagePreview && (
              <img src={uploadsUrl(`/uploads/packages/${editing.image_filename}`)} alt="Current" style={{ marginTop: '0.5rem', maxWidth: 200, borderRadius: 8 }} />
            )}
          </div>
          <div className="form-group">
            <label>Title *</label>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>From *</label>
              <input value={form.location_from} onChange={(e) => setForm((f) => ({ ...f, location_from: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>To *</label>
              <input value={form.location_to} onChange={(e) => setForm((f) => ({ ...f, location_to: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Itinerary</label>
            {(form.itinerary || []).map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <input value={item} onChange={(e) => handleItineraryChange(i, e.target.value)} placeholder={`Item ${i + 1}`} style={{ flex: 1 }} />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleRemoveItinerary(i)}>Remove</button>
              </div>
            ))}
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleAddItinerary}>+ Add item</button>
          </div>
          <div className="form-group">
            <label>Travel mode</label>
            <input value={form.travel_mode} onChange={(e) => setForm((f) => ({ ...f, travel_mode: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Hotel info</label>
            <input value={form.hotel_info} onChange={(e) => setForm((f) => ({ ...f, hotel_info: e.target.value }))} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Base price *</label>
              <input type="number" min={0} step={0.01} value={form.base_price} onChange={(e) => setForm((f) => ({ ...f, base_price: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Discount %</label>
              <input type="number" min={0} max={100} step={0.01} value={form.discount_percentage} onChange={(e) => setForm((f) => ({ ...f, discount_percentage: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Max seats *</label>
              <input type="number" min={0} value={form.max_seats} onChange={(e) => setForm((f) => ({ ...f, max_seats: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} />
            <label htmlFor="is_active" style={{ marginBottom: 0 }}>Active</label>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : (editing ? 'Update' : 'Create')}</button>
            {editing && <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card card-body">
        <h3 style={{ marginBottom: '1rem' }}>All packages</h3>
        <div className="grid grid-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="card card-body" style={{ display: 'flex', flexDirection: 'row', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ width: 80, height: 60, background: 'var(--bg-input)', borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                {pkg.image_filename ? (
                  <img src={uploadsUrl(`/uploads/packages/${pkg.image_filename}`)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : null}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{pkg.title}</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{pkg.location_from} → {pkg.location_to} • {formatPrice(pkg.base_price, pkg.discount_percentage)}</p>
                <p style={{ fontSize: '0.85rem' }}>Seats: {pkg.available_seats}/{pkg.max_seats} {!pkg.is_active && <span className="badge badge-danger">Inactive</span>}</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(pkg)}>Edit</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(pkg.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
