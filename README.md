# Inventaris Sekolah

Aplikasi inventaris sekolah mobile-first untuk guru: pilih lokasi, lalu kelola barang di dalamnya. Data disimpan di file JSON lokal.

## Preview

![Preview Inventaris Sekolah](assets/preview.png)

> Demo login: `admin` / `admin`

## Fitur Utama

- Navigasi berbasis lokasi: daftar lokasi → daftar barang
- CRUD lokasi dan barang (hapus lokasi menghapus barang di dalamnya)
- Kondisi barang: Sangat Baik, Baik, Kurang Baik, Tidak Baik
- Filter (kondisi, jenis, kelayakan), sort, dan pencarian
- Ubah jumlah cepat (±) dan penanda stok menipis
- Ekspor CSV dan cetak laporan
- Tema terang/gelap, toast notifikasi, empty state
- Mobile-first dengan bottom sheet dan touch target 44px

## Tech Stack

- Node.js + Express
- HTML, CSS, dan JavaScript vanilla
- Penyimpanan file JSON (`data/`)

## Cara Menjalankan

```bash
npm install
npm start
# buka http://localhost:3000
```

Untuk mode pengembangan dengan auto-reload:

```bash
npm run dev
```
