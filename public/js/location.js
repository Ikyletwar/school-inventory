/* =========================================================
   LOCATION VIEW — daftar barang di dalam satu lokasi
   ========================================================= */

function initLocationView() {
  /* Klik baris / tombol aksi di tabel */
  $('#items-tbody').addEventListener('click', (e) => {
    const row = e.target.closest('tr[data-id]');
    if (!row) return;

    const id = row.dataset.id;
    const item = store.items.find(i => i.id === id);
    if (!item) return;

    const act = e.target.closest('[data-act]')?.dataset.act;

    if (act === 'inc') return handleQuantityChange(id, 1, row);
    if (act === 'dec') return handleQuantityChange(id, -1, row);

    if (act === 'edit') {
      openItemForm(item);
      return;
    }

    if (act === 'del') {
      confirmModal({
        title: 'Hapus barang ini?',
        message: `Barang <strong>${esc(item.name)}</strong> akan dihapus permanen.`,
        onConfirm: async () => {
          await api.deleteItem(id);
          toast('Barang dihapus', 'success', item.name);
          bus.emit('data:reload');
        },
      });
      return;
    }

    /* Klik baris (tanpa tombol) → detail */
    openItemDetail(item);
  });

  /* Empty state: tombol tambah barang pertama */
  $('#empty-items').addEventListener('click', (e) => {
    if (e.target.closest('[data-add-item]')) openItemForm();
  });

  /* Filter */
  $('#condition-filter').addEventListener('change', (e) => {
    store.setFilter('location', { condition: e.target.value });
    renderLocationItems();
  });
  $('#category-filter').addEventListener('change', (e) => {
    store.setFilter('location', { category: e.target.value });
    renderLocationItems();
  });
  $('#usable-filter').addEventListener('change', (e) => {
    store.setFilter('location', { usable: e.target.value });
    renderLocationItems();
  });
  $('#sort-filter').addEventListener('change', (e) => {
    store.setFilter('location', { sort: e.target.value });
    renderLocationItems();
  });

  /* Pencarian barang */
  $('#search').addEventListener('input', debounce((e) => {
    if (store.ui.view !== 'location') return;
    store.setFilter('location', { q: e.target.value.trim() });
    renderLocationItems();
  }, 180));

  bus.on('data:changed', () => {
    if (store.ui.view === 'location') {
      renderLocationHero();
      renderLocationItems();
    }
  });
  bus.on('view:changed', ({ view }) => {
    if (view === 'location') {
      populateLocationFilters();
      renderLocationHero();
      renderLocationItems();
    }
  });
}

/* ---- Isi dropdown filter dari meta ---- */
function populateLocationFilters() {
  const f = store.filters.location;
  const meta = store.meta;

  const condSel = $('#condition-filter');
  condSel.innerHTML = '<option value="all">Semua kondisi</option>' +
    meta.conditions.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  condSel.value = f.condition;

  const catSel = $('#category-filter');
  catSel.innerHTML = '<option value="all">Semua jenis</option>' +
    meta.categories.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  catSel.value = f.category;

  /* Sort options dari CONFIG (tambah opsi = edit config) */
  const sortSel = $('#sort-filter');
  sortSel.innerHTML = CONFIG.SORTS
    .map(s => `<option value="${s.value}">${esc(s.label)}</option>`).join('');
  sortSel.value = f.sort;

  /* Kelayakan dari CONFIG */
  const usableSel = $('#usable-filter');
  usableSel.innerHTML = CONFIG.USABLE_FILTER
    .map(o => `<option value="${o.value}">${esc(o.label)}</option>`).join('');
  usableSel.value = f.usable;
}

/* ---- Header lokasi + breadcrumb ---- */
function renderLocationHero() {
  const loc = store.currentItem();
  if (!loc) return;

  const items = store.itemsIn(loc.id);

  $('#hero-ico').innerHTML = locationIcon(loc.icon);
  $('#hero-name').textContent = loc.name;
  $('#breadcrumb-current').textContent = loc.name;

  $('#hero-meta').innerHTML = `
    <span><strong>${fmt(items.length)}</strong> jenis barang</span>
    <span aria-hidden="true">·</span>
    <span><strong>${fmt(totalQuantity(items))}</strong> unit</span>
    <span aria-hidden="true">·</span>
    <span>Nilai <strong>${rupiah(totalValue(items))}</strong></span>
  `;
}

/* ---- Filter + sort daftar barang ---- */
function getFilteredItems() {
  const { q, condition, category, usable, sort } = store.filters.location;
  let list = store.itemsIn(store.ui.currentLocationId).slice();

  if (q) {
    const s = q.toLowerCase();
    list = list.filter(i =>
      i.name.toLowerCase().includes(s) ||
      (i.brand || '').toLowerCase().includes(s) ||
      (i.model || '').toLowerCase().includes(s) ||
      (i.serialNumber || '').toLowerCase().includes(s) ||
      (i.note || '').toLowerCase().includes(s) ||
      (i.supplier || '').toLowerCase().includes(s) ||
      i.category.toLowerCase().includes(s)
    );
  }
  if (condition !== 'all') list = list.filter(i => i.condition === condition);
  if (category !== 'all')  list = list.filter(i => i.category === category);
  if (usable === 'usable')   list = list.filter(i => i.isUsable);
  if (usable === 'unusable') list = list.filter(i => !i.isUsable);

  const sorters = {
    recent:   (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    name:     (a, b) => a.name.localeCompare(b.name, 'id'),
    qtyDesc:  (a, b) => b.quantity - a.quantity,
    qtyAsc:   (a, b) => a.quantity - b.quantity,
    cond:     (a, b) => conditionRank(a.condition) - conditionRank(b.condition),
    yearAsc:  (a, b) => (a.productionYear || 9999) - (b.productionYear || 9999),
    expiryAsc:(a, b) => {
      const da = a.expiryDate ? Date.parse(a.expiryDate) : Infinity;
      const db = b.expiryDate ? Date.parse(b.expiryDate) : Infinity;
      return da - db;
    },
  };
  list.sort(sorters[sort] || sorters.recent);
  return list;
}

/* ---- Baris tabel ---- */
function itemRowTemplate(item, index) {
  const exp = expiryStatus(item);
  const days = daysUntil(item.expiryDate);

  let expBadge = '';
  if (exp === 'expired') expBadge = '<span class="badge badge-expired badge-plain">Kadaluarsa</span>';
  else if (exp === 'expiring') expBadge = `<span class="badge badge-expiring badge-plain">${days} hari lagi</span>`;

  const sub = [item.brand, item.model, item.serialNumber ? `S/N: ${item.serialNumber}` : '']
    .filter(Boolean).join(' · ');

  return `
    <tr data-id="${item.id}"
        style="animation: cardIn 0.3s var(--ease-out) both; animation-delay:${Math.min(index * 25, 300)}ms">
      <td class="col-name" data-label="Nama barang">
        <div class="item-name">${esc(item.name)}</div>
        ${sub ? `<div class="item-sub">${esc(sub)}</div>` : ''}
      </td>
      <td data-label="Jenis">
        <span class="badge badge-cat badge-plain">${esc(item.category)}</span>
      </td>
      <td data-label="Kondisi">
        <span class="badge ${conditionClass(item.condition)}">${esc(item.condition)}</span>
        ${item.isUsable ? '' : '<span class="badge badge-unusable badge-plain" title="Tidak layak pakai">✕</span>'}
        ${expBadge}
      </td>
      <td data-label="Jumlah">
        <div class="qty-control" role="group" aria-label="Ubah jumlah ${esc(item.name)}">
          <button type="button" class="qty-btn" data-act="dec"
                  aria-label="Kurangi jumlah">−</button>
          <div class="qty-display">
            <span class="qty-value">${fmt(item.quantity)}</span>
            <span class="qty-unit">${esc(item.unit)}</span>
          </div>
          <button type="button" class="qty-btn" data-act="inc"
                  aria-label="Tambah jumlah">+</button>
        </div>
      </td>
      <td class="col-actions" data-label="Aksi">
        <div class="row-actions">
          <button type="button" class="icon-btn sm" data-act="edit"
                  aria-label="Ubah ${esc(item.name)}" title="Ubah">${I.edit}</button>
          <button type="button" class="icon-btn sm danger" data-act="del"
                  aria-label="Hapus ${esc(item.name)}" title="Hapus">${I.trash}</button>
        </div>
      </td>
    </tr>
  `;
}

/* ---- Render tabel ---- */
function renderLocationItems() {
  const tbody = $('#items-tbody');
  const wrap = $('#table-wrap');
  const empty = $('#empty-items');

  $('#search').placeholder = CONFIG.LABELS.searchLocation;

  const list = getFilteredItems();
  const hasFilter = store.filters.location.q
    || store.filters.location.condition !== 'all'
    || store.filters.location.category !== 'all'
    || store.filters.location.usable !== 'all';

  if (!list.length) {
    tbody.innerHTML = '';
    wrap.hidden = true;
    empty.hidden = false;
    $('#empty-items-title').textContent = hasFilter ? 'Barang tidak ditemukan' : CONFIG.LABELS.emptyItems;
    $('#empty-items-desc').textContent = hasFilter
      ? CONFIG.LABELS.emptyFilter
      : CONFIG.LABELS.emptyItemsDesc;
    $('#empty-items-add').hidden = hasFilter;
    return;
  }

  empty.hidden = true;
  wrap.hidden = false;
  tbody.innerHTML = list.map(itemRowTemplate).join('');
}

/* ---- Ubah jumlah (optimistic, bisa di-undo kalau gagal) ---- */
async function handleQuantityChange(id, delta, row) {
  const item = store.items.find(i => i.id === id);
  if (!item) return;

  const next = Math.max(0, item.quantity + delta);
  if (next === item.quantity) return;

  const previous = item.quantity;
  item.quantity = next;

  const valueEl = row?.querySelector('.qty-value');
  if (valueEl) {
    valueEl.textContent = fmt(next);
    valueEl.classList.remove('bump');
    void valueEl.offsetWidth;
    valueEl.classList.add('bump');
  }
  renderHomeStats();

  try {
    await api.updateQuantity(id, delta);
    /* Segarkan ringkasan hero + statistik home */
    const locations = await api.getLocations();
    store.data.locations = locations;
    renderLocationHero();
    renderHomeStats();
  } catch {
    item.quantity = previous;
    if (valueEl) valueEl.textContent = fmt(previous);
    renderHomeStats();
    toast('Gagal menyimpan perubahan jumlah', 'error');
  }
}
