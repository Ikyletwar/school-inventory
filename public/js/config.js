/* =========================================================
   KONFIGURASI PUSAT
   Ubah label, enum, atau salahan UI cukup di file ini.
   Fitur baru: tambah item ke array, lalu pakai di form/filter.
   ========================================================= */
const CONFIG = {
  APP: {
    name: 'Inventaris Sekolah',
    tagline: 'Manajemen aset sekolah',
    storagePrefix: 'inv',
  },

  /* Enum validasi — harus sama dengan backend (server.js) */
  CATEGORIES: [
    'Elektronik', 'Furnitur', 'Alat Tulis', 'Buku',
    'Olahraga', 'Laboratorium', 'Kebersihan', 'Lainnya',
  ],
  CONDITIONS: ['Sangat Baik', 'Baik', 'Kurang Baik', 'Tidak Baik'],

  /* Label tampilan — ubah teks Indonesia di sini */
  LABELS: {
    locations: 'Lokasi',
    items: 'Barang',
    addLocation: 'Tambah Lokasi',
    addItem: 'Tambah Barang',
    editLocation: 'Edit Lokasi',
    editItem: 'Edit Barang',
    searchHome: 'Cari lokasi…',
    searchLocation: 'Cari barang (nama, merk, no. seri)…',
    emptyHome: 'Belum ada lokasi',
    emptyHomeDesc: 'Tambahkan lokasi pertama (misal: Lab Komputer) untuk mulai mencatat inventaris.',
    emptyItems: 'Belum ada barang',
    emptyItemsDesc: 'Tambahkan barang pertama di lokasi ini.',
    emptyFilter: 'Tidak ada yang cocok dengan pencarian / filter Anda.',
  },

  /* Sort options untuk tabel barang */
  SORTS: [
    { value: 'recent',   label: 'Terbaru' },
    { value: 'name',     label: 'Nama (A–Z)' },
    { value: 'qtyDesc',  label: 'Jumlah terbanyak' },
    { value: 'qtyAsc',   label: 'Jumlah tersedikit' },
    { value: 'cond',     label: 'Kondisi (terbaik dulu)' },
    { value: 'yearAsc',  label: 'Tahun produksi (terlama)' },
    { value: 'expiryAsc',label: 'Kadaluarsa terdekat' },
  ],

  /* Filter kelayakan */
  USABLE_FILTER: [
    { value: 'all',      label: 'Semua kelayakan' },
    { value: 'usable',   label: 'Layak pakai' },
    { value: 'unusable', label: 'Tidak layak' },
  ],

  /* Batas stok menipis (unit) */
  LOW_STOCK_THRESHOLD: 3,
};
