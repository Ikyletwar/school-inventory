# Inventaris Sekolah

Aplikasi pencatatan inventaris sekolah yang ramah pemula — dirancang untuk guru: pilih **lokasi** dulu, lalu kelola **barang** di dalamnya.

**Demo login:** `admin` / `admin`

## Fitur

- **Navigasi berbasis lokasi** — beranda daftar lokasi → klik lokasi → daftar barang
- **CRUD lokasi & barang** — hapus lokasi = hapus semua barang di dalamnya (cascade)
- **Kondisi barang:** Sangat Baik · Baik · Kurang Baik · Tidak Baik
- Filter (kondisi, jenis, kelayakan) + sort + pencarian
- Ubah jumlah cepat (±), detail barang, stok menipis
- Ekspor **CSV** & **cetak laporan**
- Tema terang/gelap, toast notifikasi, empty-state berpetunjuk
- **Mobile-first** — bottom sheet, kartu barang, touch target 44px

## Menjalankan

```bash
npm install
npm start
# atau
node server.js
```

Buka **http://localhost:3000**

```bash
npm run dev   # auto-reload saat file berubah
```

## Teknologi

| Lapisan | Stack |
|--------|--------|
| Backend | Express (Node.js) |
| Frontend | Vanilla HTML / CSS / JS |
| Penyimpanan | JSON file (`data/`) |

> MySQL di `important.txt` tidak dipakai — versi ini sengaja file-based supaya gampang dijalankan.

## Struktur

```
school-inventory/
├── server.js              # API + static server
├── data/
│   ├── locations.json
│   └── items.json
└── public/
    ├── index.html
    ├── styles.css         # mobile-first
    └── js/
        ├── config.js      # label & enum terpusat
        ├── store.js       # state + event bus
        ├── utils.js
        ├── icons.js
        ├── api.js
        ├── ui.js          # toast, modal, konfirmasi
        ├── auth.js
        ├── home.js        # view beranda (lokasi)
        ├── location.js    # view detail lokasi
        ├── forms.js       # form lokasi/barang + detail
        └── app.js         # controller / router
```

## API

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET | `/api/meta` | Kategori + kondisi |
| GET/POST | `/api/locations` | Daftar / tambah lokasi |
| PUT/DELETE | `/api/locations/:id` | Ubah / hapus (cascade) |
| GET/POST | `/api/items` | Daftar / tambah barang (`?locationId=`) |
| PUT/DELETE | `/api/items/:id` | Ubah / hapus barang |
| PATCH | `/api/items/:id/quantity` | `{ delta }` ± jumlah |

## Konfigurasi

Ubah label, enum, atau sort di **`public/js/config.js`** saja — tidak perlu ubah banyak file.

## Lisensi

MIT
