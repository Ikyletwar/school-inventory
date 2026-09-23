const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { randomUUID } = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const LOCATIONS_FILE = path.join(DATA_DIR, 'locations.json');
const ITEMS_FILE = path.join(DATA_DIR, 'items.json');

const CATEGORIES = ['Elektronik','Furnitur','Alat Tulis','Buku','Olahraga','Laboratorium','Kebersihan','Lainnya'];
const CONDITIONS = ['Sangat Baik','Baik','Kurang Baik','Tidak Baik'];

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

/* ============ Storage ============ */
let writeQueue = Promise.resolve();

function serialize(fn) {
  writeQueue = writeQueue.then(fn);
  return writeQueue;
}

async function readJSON(file) {
  const raw = await fs.readFile(file, 'utf8');
  return JSON.parse(raw);
}
async function writeJSON(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
const readLocations = () => readJSON(LOCATIONS_FILE);
const readItems = () => readJSON(ITEMS_FILE);
const writeLocations = (d) => serialize(() => writeJSON(LOCATIONS_FILE, d));
const writeItems = (d) => serialize(() => writeJSON(ITEMS_FILE, d));

/* ============ Seed data ============ */
const SEED_LOCATIONS = [
  { name: 'Lab Komputer 1',    icon: 'monitor' },
  { name: 'Lab Biologi',       icon: 'microscope' },
  { name: 'Lab Kimia',         icon: 'flask' },
  { name: 'Ruang Guru',        icon: 'presentation' },
  { name: 'Ruang Tata Usaha',  icon: 'archive' },
  { name: 'Ruang Sapras',      icon: 'warehouse' },
  { name: 'Gudang A',          icon: 'package' },
  { name: 'Gudang Olahraga',   icon: 'dumbbell' },
  { name: 'Aula',              icon: 'users' },
  { name: 'Perpustakaan',      icon: 'book' },
];

const SEED_ITEMS = [
  { loc: 'Ruang Guru', name: 'Proyektor Epson EB-X06', category: 'Elektronik', brand: 'Epson', model: 'EB-X06', serialNumber: 'EPS-X06-2021-001', quantity: 8, unit: 'unit', condition: 'Sangat Baik', isUsable: true, productionYear: 2021, expiryDate: '', price: 6500000, supplier: 'PT Visual Jaya', note: 'Untuk presentasi kelas' },
  { loc: 'Lab Komputer 1', name: 'Laptop Asus VivoBook 14', category: 'Elektronik', brand: 'Asus', model: 'VivoBook 14 A416', serialNumber: 'ASUS-VB-2023-01', quantity: 24, unit: 'unit', condition: 'Sangat Baik', isUsable: true, productionYear: 2023, expiryDate: '', price: 5800000, supplier: 'Asus Store', note: 'Unit praktikum siswa' },
  { loc: 'Gudang A', name: 'Meja Siswa Kayu', category: 'Furnitur', brand: 'CV Kayu Jati', model: 'Standard 2020', serialNumber: 'KJ-MJ-2020', quantity: 180, unit: 'buah', condition: 'Baik', isUsable: true, productionYear: 2020, expiryDate: '', price: 350000, supplier: 'CV Kayu Jati', note: '' },
  { loc: 'Aula', name: 'Kursi Lipat Plastik', category: 'Furnitur', brand: 'Napolly', model: 'Futura', serialNumber: 'NP-FT-2021', quantity: 220, unit: 'buah', condition: 'Kurang Baik', isUsable: true, productionYear: 2021, expiryDate: '', price: 85000, supplier: 'Toko Aneka Plastik', note: 'Beberapa retak' },
  { loc: 'Ruang Sapras', name: 'Papan Tulis Whiteboard 120cm', category: 'Furnitur', brand: 'GTC', model: 'WB-120', serialNumber: 'GTC-WB-120-2019', quantity: 32, unit: 'buah', condition: 'Baik', isUsable: true, productionYear: 2019, expiryDate: '', price: 425000, supplier: 'PT GTC Stationery', note: '' },
  { loc: 'Ruang Tata Usaha', name: 'Spidol Snowman Hitam', category: 'Alat Tulis', brand: 'Snowman', model: 'Board Marker', serialNumber: '', quantity: 96, unit: 'buah', condition: 'Baik', isUsable: true, productionYear: 2025, expiryDate: '2027-12-31', price: 12000, supplier: 'Toko Alat Tulis Sinar', note: '' },
  { loc: 'Perpustakaan', name: 'Buku Paket Matematika Kelas X', category: 'Buku', brand: 'Kemdikbud', model: 'Kurikulum Merdeka', serialNumber: '', quantity: 150, unit: 'buku', condition: 'Baik', isUsable: true, productionYear: 2023, expiryDate: '', price: 45000, supplier: 'Kemdikbud', note: '' },
  { loc: 'Gudang Olahraga', name: 'Bola Basket Molten', category: 'Olahraga', brand: 'Molten', model: 'GG7X', serialNumber: 'MLT-GG7X-01', quantity: 12, unit: 'buah', condition: 'Sangat Baik', isUsable: true, productionYear: 2023, expiryDate: '', price: 480000, supplier: 'Sport Center', note: '' },
  { loc: 'Lab Biologi', name: 'Mikroskop Binokuler', category: 'Laboratorium', brand: 'Olympus', model: 'CX23', serialNumber: 'OLY-CX23-02', quantity: 6, unit: 'unit', condition: 'Kurang Baik', isUsable: true, productionYear: 2018, expiryDate: '', price: 12500000, supplier: 'PT Lab Science', note: 'Perlu kalibrasi' },
  { loc: 'Lab Kimia', name: 'Tabung Reaksi Pyrex', category: 'Laboratorium', brand: 'Pyrex', model: 'Borosilicate 16x150', serialNumber: '', quantity: 48, unit: 'buah', condition: 'Baik', isUsable: true, productionYear: 2022, expiryDate: '', price: 35000, supplier: 'PT Lab Science', note: '' },
  { loc: 'Lab Kimia', name: 'Reagen Benedict', category: 'Laboratorium', brand: 'Merck', model: 'Benedict Solution', serialNumber: 'MRK-BEN-2024', quantity: 4, unit: 'botol', condition: 'Baik', isUsable: true, productionYear: 2024, expiryDate: '2026-08-15', price: 220000, supplier: 'PT Lab Science', note: 'Cek kadaluarsa sebelum digunakan' },
  { loc: 'Ruang Sapras', name: 'Sapu Lidi', category: 'Kebersihan', brand: '-', model: '-', serialNumber: '', quantity: 2, unit: 'buah', condition: 'Baik', isUsable: true, productionYear: 2025, expiryDate: '', price: 25000, supplier: 'Toko Bangunan Jaya', note: 'Stok menipis' },
  { loc: 'Ruang Sapras', name: 'Tempat Sampah Pilah 3 Warna', category: 'Kebersihan', brand: 'Lion Star', model: 'Trio Recycle', serialNumber: '', quantity: 15, unit: 'set', condition: 'Baik', isUsable: true, productionYear: 2024, expiryDate: '', price: 165000, supplier: 'Toko Aneka Plastik', note: '' },
];

async function ensureData() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  let locations;
  try {
    await fs.access(LOCATIONS_FILE);
    locations = await readLocations();
  } catch {
    const now = new Date().toISOString();
    locations = SEED_LOCATIONS.map((s, i) => ({
      id: randomUUID(),
      ...s,
      createdAt: now,
      updatedAt: now,
    }));
    await writeJSON(LOCATIONS_FILE, locations);
  }

  try {
    await fs.access(ITEMS_FILE);
    await readItems();
  } catch {
    const now = new Date().toISOString();
    const locByName = Object.fromEntries(locations.map(l => [l.name, l.id]));
    const items = SEED_ITEMS.map((s, i) => {
      const { loc, ...rest } = s;
      return {
        id: randomUUID(),
        locationId: locByName[loc] || locations[0]?.id || null,
        acquiredAt: new Date(Date.now() - (i + 1) * 30 * 864e5).toISOString().slice(0, 10),
        ...rest,
        createdAt: now,
        updatedAt: now,
      };
    });
    await writeJSON(ITEMS_FILE, items);
  }
}

/* ============ Validation ============ */
function validateLocation(body) {
  if (!body || typeof body !== 'object') return 'Body tidak valid';
  if (!body.name || !String(body.name).trim()) return 'Nama lokasi wajib diisi';
  return null;
}

function validateItem(body) {
  if (!body || typeof body !== 'object') return 'Body tidak valid';
  if (!body.name || !String(body.name).trim()) return 'Nama barang wajib diisi';
  if (!body.locationId || !String(body.locationId).trim()) return 'Lokasi wajib dipilih';
  if (!CATEGORIES.includes(body.category)) return 'Kategori tidak valid';
  if (!CONDITIONS.includes(body.condition)) return 'Kondisi tidak valid';

  const q = Number(body.quantity);
  if (!Number.isInteger(q) || q < 0) return 'Jumlah harus bilangan bulat ≥ 0';

  if (body.productionYear !== undefined && body.productionYear !== '' && body.productionYear !== null) {
    const y = Number(body.productionYear);
    const curYear = new Date().getFullYear();
    if (!Number.isInteger(y) || y < 1900 || y > curYear + 1) return 'Tahun produksi tidak valid';
  }
  if (body.expiryDate) {
    if (Number.isNaN(Date.parse(body.expiryDate))) return 'Tanggal kadaluarsa tidak valid';
  }
  if (body.acquiredAt) {
    if (Number.isNaN(Date.parse(body.acquiredAt))) return 'Tanggal perolehan tidak valid';
  }
  if (body.price !== undefined && body.price !== '' && body.price !== null) {
    const p = Number(body.price);
    if (!Number.isFinite(p) || p < 0) return 'Harga tidak valid';
  }
  return null;
}

function normalizeLocation(body) {
  return {
    name: String(body.name).trim(),
    icon: String(body.icon || 'package').trim() || 'package',
  };
}

function normalizeItem(body) {
  const numOrEmpty = (v) => (v === '' || v === null || v === undefined) ? null : Number(v);
  return {
    locationId: String(body.locationId),
    name: String(body.name).trim(),
    category: body.category,
    brand: String(body.brand || '').trim(),
    model: String(body.model || '').trim(),
    serialNumber: String(body.serialNumber || '').trim(),
    quantity: Number(body.quantity),
    unit: String(body.unit || 'unit').trim() || 'unit',
    condition: body.condition,
    isUsable: body.isUsable === true || body.isUsable === 'true' || body.isUsable === 'on',
    productionYear: numOrEmpty(body.productionYear),
    expiryDate: body.expiryDate || '',
    acquiredAt: body.acquiredAt || new Date().toISOString().slice(0, 10),
    price: numOrEmpty(body.price) ?? 0,
    supplier: String(body.supplier || '').trim(),
    note: String(body.note || '').trim(),
  };
}

/* ============ Routes: Meta ============ */
app.get('/api/meta', (_req, res) => res.json({ categories: CATEGORIES, conditions: CONDITIONS }));

/* ============ Routes: Locations ============ */
app.get('/api/locations', async (_req, res, next) => {
  try {
    const [locations, items] = await Promise.all([readLocations(), readItems()]);
    const enriched = locations.map(l => {
      const inLoc = items.filter(i => i.locationId === l.id);
      return {
        ...l,
        itemCount: inLoc.length,
        totalQuantity: inLoc.reduce((a, b) => a + b.quantity, 0),
        totalValue: inLoc.reduce((a, b) => a + (b.price || 0) * b.quantity, 0),
        conditions: inLoc.reduce((acc, i) => { acc[i.condition] = (acc[i.condition] || 0) + 1; return acc; }, {}),
      };
    });
    res.json(enriched);
  } catch (e) { next(e); }
});

app.post('/api/locations', async (req, res, next) => {
  try {
    const err = validateLocation(req.body);
    if (err) return res.status(400).json({ error: err });
    const locations = await readLocations();
    const now = new Date().toISOString();
    const loc = { id: randomUUID(), ...normalizeLocation(req.body), createdAt: now, updatedAt: now };
    locations.unshift(loc);
    await writeLocations(locations);
    res.status(201).json({ ...loc, itemCount: 0, totalQuantity: 0, totalValue: 0, conditions: {} });
  } catch (e) { next(e); }
});

app.put('/api/locations/:id', async (req, res, next) => {
  try {
    const err = validateLocation(req.body);
    if (err) return res.status(400).json({ error: err });
    const locations = await readLocations();
    const idx = locations.findIndex(l => l.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Lokasi tidak ditemukan' });
    locations[idx] = { ...locations[idx], ...normalizeLocation(req.body), updatedAt: new Date().toISOString() };
    await writeLocations(locations);
    res.json(locations[idx]);
  } catch (e) { next(e); }
});

app.delete('/api/locations/:id', async (req, res, next) => {
  try {
    const locations = await readLocations();
    const idx = locations.findIndex(l => l.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Lokasi tidak ditemukan' });
    const [removed] = locations.splice(idx, 1);
    await writeLocations(locations);

    const items = await readItems();
    const remaining = items.filter(i => i.locationId !== req.params.id);
    if (remaining.length !== items.length) await writeItems(remaining);

    res.json({ ...removed, deletedItems: items.length - remaining.length });
  } catch (e) { next(e); }
});

/* ============ Routes: Items ============ */
app.get('/api/items', async (req, res, next) => {
  try {
    let items = await readItems();
    if (req.query.locationId) items = items.filter(i => i.locationId === req.query.locationId);
    res.json(items);
  } catch (e) { next(e); }
});

app.post('/api/items', async (req, res, next) => {
  try {
    const err = validateItem(req.body);
    if (err) return res.status(400).json({ error: err });
    const locations = await readLocations();
    if (!locations.some(l => l.id === req.body.locationId)) {
      return res.status(400).json({ error: 'Lokasi tidak valid' });
    }
    const items = await readItems();
    const now = new Date().toISOString();
    const item = { id: randomUUID(), ...normalizeItem(req.body), createdAt: now, updatedAt: now };
    items.unshift(item);
    await writeItems(items);
    res.status(201).json(item);
  } catch (e) { next(e); }
});

app.put('/api/items/:id', async (req, res, next) => {
  try {
    const err = validateItem(req.body);
    if (err) return res.status(400).json({ error: err });
    const locations = await readLocations();
    if (!locations.some(l => l.id === req.body.locationId)) {
      return res.status(400).json({ error: 'Lokasi tidak valid' });
    }
    const items = await readItems();
    const idx = items.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Barang tidak ditemukan' });
    items[idx] = { ...items[idx], ...normalizeItem(req.body), updatedAt: new Date().toISOString() };
    await writeItems(items);
    res.json(items[idx]);
  } catch (e) { next(e); }
});

app.patch('/api/items/:id/quantity', async (req, res, next) => {
  try {
    const delta = Number(req.body.delta);
    if (!Number.isInteger(delta)) return res.status(400).json({ error: 'Delta tidak valid' });
    const items = await readItems();
    const idx = items.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Barang tidak ditemukan' });
    items[idx] = { ...items[idx], quantity: Math.max(0, items[idx].quantity + delta), updatedAt: new Date().toISOString() };
    await writeItems(items);
    res.json(items[idx]);
  } catch (e) { next(e); }
});

app.delete('/api/items/:id', async (req, res, next) => {
  try {
    const items = await readItems();
    const idx = items.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Barang tidak ditemukan' });
    const [removed] = items.splice(idx, 1);
    await writeItems(items);
    res.json(removed);
  } catch (e) { next(e); }
});

/* ============ Error handler ============ */
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan server' });
});

/* ============ Boot ============ */
ensureData().then(() => {
  app.listen(PORT, () => {
    console.log(`\n  ✦ Inventaris Sekolah siap di http://localhost:${PORT}\n`);
  });
});
