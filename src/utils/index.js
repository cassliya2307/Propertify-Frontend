// ── Date helpers ──────────────────────────────────────────────────────────────
export function formatDate(iso, opts = {}) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', ...opts,
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function timeAgo(iso) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30)  return `${days}d ago`;
  return formatDate(iso);
}

// ── String helpers ────────────────────────────────────────────────────────────
export function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function initials(name = '') {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

export function truncate(str = '', max = 40) {
  return str.length > max ? str.slice(0, max) + '…' : str;
}

// ── Number helpers ────────────────────────────────────────────────────────────
export function formatCurrency(amount, currency = 'NGN') {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(amount);
}

export function formatNumber(n) {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('en-NG').format(n);
}

// ── Object helpers ────────────────────────────────────────────────────────────
export function omit(obj, keys) {
  const result = { ...obj };
  keys.forEach(k => delete result[k]);
  return result;
}

export function pick(obj, keys) {
  return Object.fromEntries(keys.filter(k => k in obj).map(k => [k, obj[k]]));
}

// ── Avatar color (deterministic by name) ─────────────────────────────────────
const AVATAR_COLORS = [
  '#2D6A4F','#2563EB','#7C3AED','#EA580C',
  '#0891B2','#BE185D','#16A34A','#B45309',
];
export function avatarColor(name = '') {
  let hash = 0;
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
