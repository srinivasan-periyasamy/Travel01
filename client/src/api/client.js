const BASE = import.meta.env.VITE_API_URL || '';

function getToken() {
  return localStorage.getItem('token');
}

export async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  auth: {
    register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    verifyOtp: (body) => request('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify(body) }),
    resendOtp: (body) => request('/api/auth/resend-otp', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request('/api/auth/me'),
  },
  packages: {
    list: () => request('/api/packages'),
    get: (id) => request(`/api/packages/${id}`),
  },
  bookings: {
    create: (body) => request('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
    my: () => request('/api/bookings'),
    get: (id) => request(`/api/bookings/${id}`),
  },
  admin: {
    dashboard: () => request('/api/admin/dashboard'),
    packages: {
      list: () => request('/api/admin/packages'),
      create: (formData) => request('/api/admin/packages', { method: 'POST', body: formData }),
      update: (id, formData) => request(`/api/admin/packages/${id}`, { method: 'PUT', body: formData }),
      delete: (id) => request(`/api/admin/packages/${id}`, { method: 'DELETE' }),
    },
    bookings: (params) => request('/api/admin/bookings?' + new URLSearchParams(params).toString()),
    exportCsv: (params) => `${BASE}/api/admin/bookings/export${params && Object.keys(params).length ? '?' + new URLSearchParams(params).toString() : ''}`,
    confirmBooking: (id) => request(`/api/admin/bookings/${id}/confirm`, { method: 'POST' }),
    cancelBooking: (id) => request(`/api/admin/bookings/${id}/cancel`, { method: 'POST' }),
    completeBooking: (id) => request(`/api/admin/bookings/${id}/complete`, { method: 'POST' }),
    users: () => request('/api/admin/users'),
    setUserActive: (id, is_active) => request(`/api/admin/users/${id}/active`, { method: 'PATCH', body: JSON.stringify({ is_active }) }),
    setUserRole: (id, role) => request(`/api/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  },
};

export function uploadsUrl(path) {
  if (!path) return null;
  const base = import.meta.env.VITE_API_URL || '';
  return path.startsWith('http') ? path : `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}
