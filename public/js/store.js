/* =========================================================
   STORE — state terpusat + event bus ringan
   Modul lain: store.get(...) / store.set(...) / bus.on/emit
   Tidak perlu saling panggil antar view langsung.
   ========================================================= */

/* ---- Event bus ---- */
const bus = {
  _map: Object.create(null),
  on(event, handler) {
    (this._map[event] ||= []).push(handler);
    return () => this.off(event, handler);
  },
  off(event, handler) {
    const list = this._map[event];
    if (!list) return;
    const i = list.indexOf(handler);
    if (i >= 0) list.splice(i, 1);
  },
  emit(event, payload) {
    (this._map[event] || []).slice().forEach(fn => {
      try { fn(payload); } catch (e) { console.error(`[bus:${event}]`, e); }
    });
  },
};

/* ---- State ---- */
const store = {
  data: {
    /* Data server */
    locations: [],
    items: [],
    meta: { categories: CONFIG.CATEGORIES, conditions: CONFIG.CONDITIONS },

    /* UI state */
    ui: {
      view: 'home',          // 'home' | 'location'
      currentLocationId: null,
      loading: true,
      ready: false,          // sudah pernah load data?
    },

    /* Filter per view (reset saat pindah view) */
    filters: {
      home:     { q: '' },
      location: { q: '', condition: 'all', category: 'all', usable: 'all', sort: 'recent' },
    },
  },

  /* ---- Getters ---- */
  get locations() { return this.data.locations; },
  get items() { return this.data.items; },
  get meta() { return this.data.meta; },
  get ui() { return this.data.ui; },
  get filters() { return this.data.filters; },

  locationById(id) {
    return this.data.locations.find(l => l.id === id) || null;
  },
  itemsIn(locationId) {
    return this.data.items.filter(i => i.locationId === locationId);
  },
  currentItem() {
    const id = this.data.ui.currentLocationId;
    return id ? this.locationById(id) : null;
  },

  /* ---- Mutations (emit event otomatis) ---- */
  setView(view, locationId = null) {
    this.data.ui.view = view;
    this.data.ui.currentLocationId = locationId;
    if (view === 'home') {
      this.resetFilter('home');
    } else {
      this.resetFilter('location');
    }
    bus.emit('view:changed', { view, locationId });
  },

  setLoading(loading) {
    this.data.ui.loading = loading;
    bus.emit('loading:changed', loading);
  },

  setData({ locations, items, meta }) {
    if (locations) this.data.locations = locations;
    if (items) this.data.items = items;
    if (meta) this.data.meta = meta;
    this.data.ui.ready = true;
    this.data.ui.loading = false;
    bus.emit('data:changed', this.data);
  },

  setFilter(view, patch) {
    Object.assign(this.data.filters[view], patch);
    bus.emit('filter:changed', { view, filter: { ...this.data.filters[view] } });
  },

  resetFilter(view) {
    if (view === 'home') {
      this.data.filters.home = { q: '' };
    } else {
      this.data.filters.location = { q: '', condition: 'all', category: 'all', usable: 'all', sort: 'recent' };
    }
    bus.emit('filter:changed', { view, filter: { ...this.data.filters[view] } });
  },
};
