/* =========================================================
   API — satu-satunya tempat fetch ke backend.
   Tambah endpoint baru di sini saja.
   ========================================================= */
const api = {
  async request(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || 'Terjadi kesalahan server');
    return body;
  },

  /* Meta (kategori + kondisi) */
  getMeta: () => api.request('/api/meta'),

  /* Lokasi */
  getLocations: () => api.request('/api/locations'),
  createLocation: (data) => api.request('/api/locations', { method: 'POST', body: JSON.stringify(data) }),
  updateLocation: (id, data) => api.request(`/api/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLocation: (id) => api.request(`/api/locations/${id}`, { method: 'DELETE' }),

  /* Barang */
  getItems: (locationId) => {
    const qs = locationId ? `?locationId=${encodeURIComponent(locationId)}` : '';
    return api.request(`/api/items${qs}`);
  },
  createItem: (data) => api.request('/api/items', { method: 'POST', body: JSON.stringify(data) }),
  updateItem: (id, data) => api.request(`/api/items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteItem: (id) => api.request(`/api/items/${id}`, { method: 'DELETE' }),
  updateQuantity: (id, delta) =>
    api.request(`/api/items/${id}/quantity`, { method: 'PATCH', body: JSON.stringify({ delta }) }),
};
