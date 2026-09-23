/* =========================================================
   UTILS — helper murni (tanpa dependensi DOM view)
   ========================================================= */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function debounce(fn, ms = 200) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

const fmt  = (n) => Number(n).toLocaleString('id-ID');
const rupiah = (n) => 'Rp ' + fmt(n || 0);

const DAY_MS = 86400000;

/* ---- Kondisi → class CSS badge ---- */
const CONDITION_CLASS = Object.fromEntries(
  CONFIG.CONDITIONS.map(c => [c, 'cond-' + c.toLowerCase().replace(/\s+/g, '-')])
);

function conditionClass(cond) {
  return CONDITION_CLASS[cond] || 'cond-baik';
}

/* ---- Urutan kondisi (untuk sort: terbaik → terburuk) ---- */
function conditionRank(cond) {
  const i = CONFIG.CONDITIONS.indexOf(cond);
  return i === -1 ? CONFIG.CONDITIONS.length : i;
}

/* ---- Tanggal ---- */
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr + 'T00:00:00').getTime();
  const today = new Date(new Date().toDateString()).getTime();
  return Math.round((target - today) / DAY_MS);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function expiryStatus(item) {
  const days = daysUntil(item.expiryDate);
  if (days === null) return null;
  if (days < 0) return 'expired';
  if (days <= 90) return 'expiring';
  return 'valid';
}

/* Barang perlu perhatian guru? (stok tipis / rusak / kadaluarsa) */
function needsAttention(item) {
  const st = expiryStatus(item);
  return item.quantity <= CONFIG.LOW_STOCK_THRESHOLD
    || !item.isUsable
    || item.condition === 'Tidak Baik'
    || item.condition === 'Kurang Baik'
    || st === 'expired'
    || st === 'expiring';
}

/* Total nilai aset sebuah daftar barang */
function totalValue(items) {
  return items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
}

function totalQuantity(items) {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}
