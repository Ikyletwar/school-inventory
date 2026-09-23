/* =========================================================
   APP CONTROLLER — bootstrap, routing view, aksi global
   Satu-satunya tempat yang "tahu" tentang semua view.
   Tambah view baru: daftarkan di applyView() + tombol aksi.
   ========================================================= */
const App = {
  /* ---- Muat ulang data dari server ---- */
  async refresh() {
    store.setLoading(true);
    try {
      const [locations, items, meta] = await Promise.all([
        api.getLocations(),
        api.getItems(),
        api.getMeta(),
      ]);
      store.setData({ locations, items, meta });
      bus.emit('data:changed', store.data);
    } catch (err) {
      store.setLoading(false);
      toast('Gagal memuat data', 'error', 'Periksa koneksi server lalu muat ulang halaman.');
      console.error(err);
    }
  },

  /* ---- Navigasi: Home ---- */
  goHome() {
    store.setView('home');
    this.applyView();
    renderHome();
  },

  /* ---- Navigasi: detail lokasi ---- */
  async openLocation(locationId) {
    const loc = store.locationById(locationId);
    if (!loc) {
      this.goHome();
      return;
    }
    store.setView('location', locationId);
    this.applyView();
    /* render dipicu event view:changed → location.js */
  },

  /* ---- Terapkan perubahan chrome (topbar/CTA) per view ---- */
  applyView() {
    const view = store.ui.view;
    const isLocation = view === 'location';

    $('#view-home').classList.toggle('active', !isLocation);
    $('#view-location').classList.toggle('active', isLocation);

    $('#back-btn').hidden = !isLocation;
    $$('.js-export').forEach(b => { b.hidden = !isLocation; });
    $$('.js-print').forEach(b => { b.hidden = !isLocation; });
    const mActions = $('#filters-mobile-actions');
    if (mActions) mActions.hidden = !isLocation;

    $('#add-btn-label').textContent = isLocation ? 'Barang' : 'Lokasi';
    $('#add-btn').setAttribute('aria-label',
      isLocation ? 'Tambah barang di lokasi ini' : 'Tambah lokasi baru');

    const loc = store.currentItem();
    $('#tagline').textContent = isLocation && loc ? loc.name : CONFIG.APP.tagline;

    /* breadcrumb hanya di location view */
    const bc = $('.breadcrumb');
    if (bc) bc.hidden = !isLocation;
    $('#breadcrumb-home').hidden = !isLocation;
    $('#breadcrumb-sep').hidden = !isLocation;
    $('#breadcrumb-current-wrap').hidden = !isLocation;

    /* reset nilai pencarian saat pindah view */
    $('#search').value = '';
  },

  /* ---- Aksi tombol global ---- */
  handlePrimaryAction() {
    if (store.ui.view === 'location') openItemForm();
    else openLocationForm();
  },

  async exportCsv() {
    const list = store.ui.view === 'location'
      ? getFilteredItems()
      : store.items;

    if (!list.length) {
      toast('Tidak ada data untuk diunduh', 'error');
      return;
    }

    const locationName = (id) => store.locationById(id)?.name || '';
    const headers = [
      'Nama', 'Lokasi', 'Jenis', 'Merk', 'Model', 'Nomor Seri',
      'Jumlah', 'Satuan', 'Kondisi', 'Layak Pakai',
      'Tahun Produksi', 'Kadaluarsa', 'Tanggal Perolehan',
      'Harga Satuan', 'Total Nilai', 'Pemasok', 'Catatan',
    ];
    const escapeCell = (v) => {
      const s = String(v ?? '');
      return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const rows = list.map(i => [
      i.name, locationName(i.locationId), i.category, i.brand, i.model, i.serialNumber,
      i.quantity, i.unit, i.condition, i.isUsable ? 'Ya' : 'Tidak',
      i.productionYear || '', i.expiryDate || '', i.acquiredAt || '',
      i.price || 0, (i.price || 0) * i.quantity, i.supplier, i.note,
    ]);

    const csv = [headers, ...rows].map(r => r.map(escapeCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    const scope = store.ui.view === 'location' && store.currentItem()
      ? store.currentItem().name.replace(/\s+/g, '-').toLowerCase()
      : 'semua-lokasi';
    a.href = url;
    a.download = `inventaris-${scope}-${date}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Berhasil diunduh', 'success', `${list.length} barang disimpan ke CSV`);
  },

  printReport() {
    const list = store.ui.view === 'location' ? getFilteredItems() : store.items;
    if (!list.length) {
      toast('Tidak ada data untuk dicetak', 'error');
      return;
    }

    $('#print-date').textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    $('#print-summary').innerHTML = `
      <span>Jenis barang: <strong>${fmt(list.length)}</strong></span>
      <span>Total unit: <strong>${fmt(totalQuantity(list))}</strong></span>
      <span>Nilai aset: <strong>${rupiah(totalValue(list))}</strong></span>
    `;
    setTimeout(() => window.print(), 150);
  },

  /* ---- Init ---- */
  init() {
    this.initTheme();
    this.initTopbar();
    this.initKeyboard();
    this.initEvents();

    $('#year').textContent = new Date().getFullYear();

    initAuth();
    initHomeView();
    initLocationView();

    if (auth.isLoggedIn()) {
      this.goHome();
      this.refresh();
    } else {
      /* Tetap render skeleton supaya background tidak kosong */
      renderHome();
      api.getMeta().then(meta => {
        store.data.meta = meta;
      }).catch(() => {});
    }
  },

  initTheme() {
    const saved = localStorage.getItem(CONFIG.APP.storagePrefix + '-theme');
    const preferDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', saved || (preferDark ? 'dark' : 'light'));

    $('#theme-toggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(CONFIG.APP.storagePrefix + '-theme', next);
    });
  },

  initTopbar() {
    $('#brand-home').addEventListener('click', () => this.goHome());
    $('#back-btn').addEventListener('click', () => this.goHome());
    $('#add-btn').addEventListener('click', () => this.handlePrimaryAction());
    $('#export-btn').addEventListener('click', () => this.exportCsv());
    $('#print-btn').addEventListener('click', () => this.printReport());
    $$('.filters-mobile-actions .js-export').forEach(btn =>
      btn.addEventListener('click', () => this.exportCsv()));
    $$('.filters-mobile-actions .js-print').forEach(btn =>
      btn.addEventListener('click', () => this.printReport()));

    $('#low-stock-badge').addEventListener('click', () => {
      if (store.ui.view !== 'location') {
        toast('Buka salah satu lokasi untuk melihat detail stok', 'info');
        return;
      }
      store.setFilter('location', { sort: 'qtyAsc' });
      $('#sort-filter').value = 'qtyAsc';
      renderLocationItems();
      toast('Diurutkan dari stok tersedikit', 'info');
    });
  },

  initKeyboard() {
    document.addEventListener('keydown', (e) => {
      /* ⌘K / Ctrl+K → fokus pencarian */
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        $('#search').focus();
        $('#search').select();
        return;
      }
      /* "/" → fokus pencarian (saat tidak sedang mengetik) */
      if (e.key === '/' && document.activeElement === document.body) {
        e.preventDefault();
        $('#search').focus();
        return;
      }
      /* "n" → tambah (saat tidak sedang mengetik & sudah login) */
      if (e.key.toLowerCase() === 'n'
          && document.activeElement === document.body
          && auth.isLoggedIn()) {
        e.preventDefault();
        this.handlePrimaryAction();
      }
    });
  },

  initEvents() {
    /* Perubahan data → render ulang view aktif + statistik */
    bus.on('data:changed', () => {
      renderHomeStats();
      if (store.ui.view === 'location') {
        /* Lokasi mungkin sudah dihapus */
        if (!store.currentItem()) {
          this.goHome();
          toast('Lokasi sudah dihapus', 'info');
        }
      }
    });

    /* Event dari view lain */
    bus.on('data:reload', () => this.refresh());
    bus.on('navigate:location', (id) => this.openLocation(id));

    bus.on('view:changed', () => this.applyView());
  },
};

/* ---- Jalankan tepat sekali ---- */
(function bootstrap() {
  const start = () => {
    if (window.__appStarted) return;
    window.__appStarted = true;
    App.init();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
