export function formatPrice(amount, discountPercentage = 0) {
  const n = Number(amount) || 0;
  const d = Number(discountPercentage) || 0;
  const final = d ? n * (1 - d / 100) : n;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(final);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}
