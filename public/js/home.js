/* =========================================================
   HOME VIEW — daftar lokasi (halaman awal)
   Komunikasi dengan luar lewat bus (event), bukan panggil
   fungsi view lain secara langsung.
   ========================================================= */

function initHomeView() {
  /* Klik kartu lokasi → buka; tombol edit/hapus → aksi */
  $('#loc-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.loc-card');
    if (!card) return;

    const id = card.dataset.id;
    const loc = store.locationById(id);
    if (!loc) return;

    const act = e.target.closest('[data-act]')?.dataset.act;

    if (act === 'edit') {
      openLocationForm(loc);
      return;
    }
    if (act === 'del') {
      confirmModal({
        title: 'Hapus lokasi ini?',
        message: `Lokasi <strong>${esc(loc.name)}</strong> beserta <strong>${loc.itemCount}</strong> jenis barang di dalamnya akan dihapus permanen dan tidak bisa dikembalikan.`,
        onConfirm: async () => {
          await api.deleteLocation(id);
          toast('Lokasi dihapus', 'success', loc.name);
          bus.emit('data:reload');
        },
      });
      return;
    }

    /* Klik badan kartu → lihat barang */
    bus.emit('navigate:location', id);
  });

  /* Empty state: tombol tambah lokasi pertama */
  $('#empty-locations').addEventListener('click', (e) => {
    if (e.target.closest('[data-add-location]')) openLocationForm();
  });

  /* Pencarian lokasi */
  $('#search').addEventListener('input', debounce((e) => {
    if (store.ui.view !== 'home') return;
    store.setFilter('home', { q: e.target.value.trim() });
    renderHome();
  }, 180));

  /* Re-render saat data / filter berubah */
  bus.on('data:changed', () => { if (store.ui.view === 'home') renderHome(); });
  bus.on('filter:changed', ({ view }) => { if (view === 'home') renderHome(); });
}

/* ---- Filter pencarian ---- */
function getFilteredLocations() {
  const q = store.filters.home.q.toLowerCase();
  if (!q) return store.locations;
  return store.locations.filter(l => l.name.toLowerCase().includes(q));
}

/* ---- Ringkasan statistik atas ---- */
function renderHomeStats() {
  const locations = store.locations;
  const items = store.items;

  animateNumber($('#stat-locations'), locations.length);
  animateNumber($('#stat-items'), items.length);
  animateNumber($('#stat-qty'), totalQuantity(items));
  animateNumber($('#stat-value'), totalValue(items), true);
  animateNumber($('#stat-alert'), items.filter(needsAttention).length);

  /* Badge stok menipis */
  const lowCount = items.filter(i => i.quantity <= CONFIG.LOW_STOCK_THRESHOLD).length;
  const badge = $('#low-stock-badge');
  badge.hidden = lowCount === 0;
  $('#low-stock-count').textContent = lowCount;
}

/* ---- Badge kondisi terburuk di lokasi ---- */
function worstConditionBadges(conditions) {
  const entries = Object.entries(conditions || {})
    .sort((a, b) => conditionRank(a[0]) - conditionRank(b[0]));

  if (!entries.length) {
    return '<span class="badge badge-plain badge-empty">Belum ada barang</span>';
  }

  /* Tampilkan maksimal 3 jenis kondisi supaya rapi */
  return entries.slice(0, 3).map(([cond, count]) =>
    `<span class="badge ${conditionClass(cond)}" title="${esc(cond)}: ${count} jenis barang">${esc(cond)} · ${count}</span>`
  ).join('');
}

/* ---- Kartu lokasi ---- */
function locationCardTemplate(loc, index) {
  return `
    <article class="loc-card" data-id="${loc.id}" style="--delay:${Math.min(index * 40, 400)}ms"
             role="button" tabindex="0"
             aria-label="Buka lokasi ${esc(loc.name)}">
      <div class="loc-card-head">
        <div class="loc-card-ico">${locationIcon(loc.icon)}</div>
        <div class="loc-card-actions">
          <button type="button" class="icon-btn sm" data-act="edit"
                  aria-label="Ubah lokasi ${esc(loc.name)}" title="Ubah">${I.edit}</button>
          <button type="button" class="icon-btn sm danger" data-act="del"
                  aria-label="Hapus lokasi ${esc(loc.name)}" title="Hapus">${I.trash}</button>
        </div>
      </div>

      <h3 class="loc-card-title">${esc(loc.name)}</h3>

      <div class="loc-card-stats">
        <div class="row">
          <span class="k">Jenis barang</span>
          <span class="v">${fmt(loc.itemCount)}</span>
        </div>
        <div class="row">
          <span class="k">Total unit</span>
          <span class="v">${fmt(loc.totalQuantity)}</span>
        </div>
      </div>

      <div class="loc-card-foot">
        ${worstConditionBadges(loc.conditions)}
      </div>
    </article>
  `;
}

/* ---- Render utama ---- */
function renderHome() {
  const grid = $('#loc-grid');
  const empty = $('#empty-locations');
  const searchInput = $('#search');

  /* Placeholder pencarian mengikuti view */
  searchInput.placeholder = CONFIG.LABELS.searchHome;

  if (store.ui.loading && !store.ui.ready) {
    grid.innerHTML = Array.from({ length: 6 }, () => `
      <div class="skeleton" aria-hidden="true">
        <div class="sk-line sk-sm"></div>
        <div class="sk-line sk-lg"></div>
        <div class="sk-line sk-md"></div>
        <div class="sk-line sk-sm"></div>
      </div>`).join('');
    empty.hidden = true;
    return;
  }

  const list = getFilteredLocations();
  const hasQuery = Boolean(store.filters.home.q);

  if (!list.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    $('#empty-locations-title').textContent = hasQuery
      ? 'Lokasi tidak ditemukan'
      : CONFIG.LABELS.emptyHome;
    $('#empty-locations-desc').textContent = hasQuery
      ? CONFIG.LABELS.emptyFilter
      : CONFIG.LABELS.emptyHomeDesc;
    /* Sembunyikan tombol kalau cuma hasil pencarian kosong */
    $('#empty-locations-add').hidden = hasQuery;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = list.map(locationCardTemplate).join('');

  renderHomeStats();
}
