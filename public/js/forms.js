/* =========================================================
   FORMS — form lokasi, form barang, modal detail barang
   Pola seragam: template → bind → validate → submit.
   Tambah field baru: edit template + payload + (opsional)
   validasi di validateItemPayload.
   ========================================================= */

/* =========================================================
   1. FORM LOKASI
   ========================================================= */
function openLocationForm(location = null) {
  const isEdit = Boolean(location);
  const iconNames = Object.keys(LOCATION_ICONS);
  const currentIcon = location?.icon || 'package';

  const modal = el(`
    <div class="modal modal-md" role="dialog" aria-modal="true" aria-labelledby="loc-form-title">
      <div class="modal-head">
        <div>
          <h2 id="loc-form-title">${isEdit ? 'Ubah Lokasi' : 'Tambah Lokasi'}</h2>
          <p>${isEdit ? 'Perbarui nama atau ikon lokasi.' : 'Contoh: Lab Komputer 2, Ruang Guru, Gudang B.'}</p>
        </div>
        <button type="button" class="icon-btn sm" data-close aria-label="Tutup">${I.close}</button>
      </div>

      <form class="modal-body" id="loc-form" novalidate>
        <div class="form-section">
          <div class="form-section-title">Informasi lokasi</div>
          <div class="form-grid">
            <div class="field full">
              <label for="lf-name">Nama lokasi <span class="req" aria-hidden="true">*</span></label>
              <input id="lf-name" name="name" type="text" required
                     value="${esc(location?.name || '')}"
                     placeholder="cth. Lab Komputer 2"
                     autocomplete="off" />
              <span class="field-hint">Nama yang mudah dikenali guru &amp; siswa.</span>
            </div>

            <div class="field full">
              <label>Ikon (pilih salah satu)</label>
              <div class="icon-picker" id="icon-picker" role="radiogroup" aria-label="Pilih ikon lokasi">
                ${iconNames.map(name => `
                  <button type="button"
                          class="icon-opt ${name === currentIcon ? 'active' : ''}"
                          data-icon="${name}"
                          role="radio"
                          aria-checked="${name === currentIcon}"
                          aria-label="${name}"
                          title="${name}">
                    ${LOCATION_ICONS[name]}
                  </button>
                `).join('')}
              </div>
              <input type="hidden" name="icon" id="lf-icon" value="${esc(currentIcon)}" />
            </div>
          </div>
        </div>

        <div class="modal-foot">
          <button type="button" class="btn btn-ghost btn-lg" data-close>Batal</button>
          <button type="submit" class="btn btn-primary btn-lg">
            ${isEdit ? 'Simpan Perubahan' : 'Tambah Lokasi'}
          </button>
        </div>
      </form>
    </div>
  `);

  const form = $('#loc-form', modal);
  const { close } = openModal(modal, { autofocus: $('#lf-name', modal) });

  /* Pilih ikon */
  $('#icon-picker', modal).addEventListener('click', (e) => {
    const opt = e.target.closest('.icon-opt');
    if (!opt) return;
    $$('.icon-opt', modal).forEach(o => {
      o.classList.remove('active');
      o.setAttribute('aria-checked', 'false');
    });
    opt.classList.add('active');
    opt.setAttribute('aria-checked', 'true');
    $('#lf-icon', modal).value = opt.dataset.icon;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get('name') || '').trim(),
      icon: String(fd.get('icon') || 'package'),
    };

    if (!payload.name) {
      toast('Nama lokasi wajib diisi', 'error');
      $('#lf-name', modal).focus();
      return;
    }

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;

    try {
      if (isEdit) {
        await api.updateLocation(location.id, payload);
        toast('Lokasi diperbarui', 'success', payload.name);
      } else {
        await api.createLocation(payload);
        toast('Lokasi ditambahkan', 'success', payload.name);
      }
      close();
      bus.emit('data:reload');
    } catch (err) {
      toast(err.message || 'Gagal menyimpan', 'error');
      submitBtn.disabled = false;
    }
  });
}

/* =========================================================
   2. FORM BARANG
   ========================================================= */
function validateItemPayload(p) {
  if (!p.name) return 'Nama barang wajib diisi.';
  if (!p.locationId) return 'Pilih lokasi penyimpanan barang.';
  if (!Number.isInteger(p.quantity) || p.quantity < 0) return 'Jumlah harus berupa angka ≥ 0.';
  if (!CONFIG.CATEGORIES.includes(p.category)) return 'Pilih jenis barang yang valid.';
  if (!CONFIG.CONDITIONS.includes(p.condition)) return 'Pilih kondisi barang yang valid.';
  return null;
}

function openItemForm(item = null) {
  const isEdit = Boolean(item);
  const nowYear = new Date().getFullYear();
  const locations = store.locations;
  const meta = store.meta;

  if (!locations.length) {
    toast('Tambahkan lokasi dulu sebelum menambah barang', 'info');
    openLocationForm();
    return;
  }

  const d = item || {
    name: '',
    locationId: store.ui.currentLocationId || locations[0].id,
    category: meta.categories[0] || 'Lainnya',
    brand: '', model: '', serialNumber: '',
    condition: meta.conditions[0] || 'Baik',
    isUsable: true,
    quantity: 1, unit: 'unit',
    productionYear: nowYear,
    expiryDate: '',
    acquiredAt: new Date().toISOString().slice(0, 10),
    price: 0, supplier: '', note: '',
  };

  const modal = el(`
    <div class="modal modal-lg" role="dialog" aria-modal="true" aria-labelledby="item-form-title">
      <div class="modal-head">
        <div>
          <h2 id="item-form-title">${isEdit ? 'Ubah Barang' : 'Tambah Barang'}</h2>
          <p>${isEdit ? 'Perbarui informasi barang ini.' : 'Isi data barang baru. Kolom bertanda * wajib diisi.'}</p>
        </div>
        <button type="button" class="icon-btn sm" data-close aria-label="Tutup">${I.close}</button>
      </div>

      <form class="modal-body" id="item-form" novalidate>
        <!-- Bagian 1: Inti -->
        <div class="form-section">
          <div class="form-section-title">Informasi utama</div>
          <div class="form-grid">
            <div class="field full">
              <label for="f-name">Nama barang <span class="req">*</span></label>
              <input id="f-name" name="name" type="text" required
                     value="${esc(d.name)}"
                     placeholder="cth. Proyektor Epson EB-X06"
                     autocomplete="off" />
            </div>

            <div class="field">
              <label for="f-loc">Lokasi <span class="req">*</span></label>
              <select id="f-loc" name="locationId" required>
                ${locations.map(l =>
                  `<option value="${l.id}" ${l.id === d.locationId ? 'selected' : ''}>${esc(l.name)}</option>`
                ).join('')}
              </select>
              <span class="field-hint">Di mana barang disimpan?</span>
            </div>

            <div class="field">
              <label for="f-cat">Jenis / kategori</label>
              <select id="f-cat" name="category">
                ${meta.categories.map(c =>
                  `<option value="${esc(c)}" ${c === d.category ? 'selected' : ''}>${esc(c)}</option>`
                ).join('')}
              </select>
            </div>

            <div class="field">
              <label for="f-cond">Kondisi <span class="req">*</span></label>
              <select id="f-cond" name="condition">
                ${meta.conditions.map(c =>
                  `<option value="${esc(c)}" ${c === d.condition ? 'selected' : ''}>${esc(c)}</option>`
                ).join('')}
              </select>
              <span class="field-hint">Sangat Baik → Baik → Kurang Baik → Tidak Baik.</span>
            </div>

            <div class="field">
              <label>Kelayakan pakai</label>
              <div class="toggle-wrap">
                <button type="button" id="f-usable-toggle"
                        class="toggle ${d.isUsable ? 'on' : ''}"
                        role="switch" aria-checked="${d.isUsable}"
                        aria-label="Barang layak pakai"></button>
                <span class="toggle-label" id="f-usable-label">${d.isUsable ? 'Layak pakai' : 'Tidak layak'}</span>
                <input type="hidden" name="isUsable" id="f-usable" value="${d.isUsable}" />
              </div>
            </div>

            <div class="field">
              <label for="f-qty">Jumlah <span class="req">*</span></label>
              <input id="f-qty" name="quantity" type="number" min="0" step="1" required
                     value="${d.quantity}" />
            </div>

            <div class="field">
              <label for="f-unit">Satuan</label>
              <input id="f-unit" name="unit" type="text"
                     value="${esc(d.unit)}" placeholder="unit / buah / set" />
            </div>
          </div>
        </div>

        <!-- Bagian 2: Detail teknis -->
        <div class="form-section">
          <div class="form-section-title">Detail teknis <span class="optional">(boleh dikosongkan)</span></div>
          <div class="form-grid">
            <div class="field">
              <label for="f-brand">Merk / pabrikan</label>
              <input id="f-brand" name="brand" type="text"
                     value="${esc(d.brand)}" placeholder="cth. Epson" />
            </div>
            <div class="field">
              <label for="f-model">Model / tipe</label>
              <input id="f-model" name="model" type="text"
                     value="${esc(d.model)}" placeholder="cth. EB-X06" />
            </div>
            <div class="field">
              <label for="f-serial">Nomor seri / kode inventaris</label>
              <input id="f-serial" name="serialNumber" type="text"
                     value="${esc(d.serialNumber)}" placeholder="cth. EPS-X06-2021-001" />
            </div>
            <div class="field">
              <label for="f-year">Tahun produksi</label>
              <input id="f-year" name="productionYear" type="number"
                     min="1900" max="${nowYear + 1}" step="1"
                     value="${d.productionYear ?? ''}" placeholder="cth. 2023" />
            </div>
            <div class="field">
              <label for="f-expiry">Tanggal kadaluarsa</label>
              <input id="f-expiry" name="expiryDate" type="date" value="${esc(d.expiryDate)}" />
              <span class="field-hint">Kosongkan jika tidak kadaluarsa.</span>
            </div>
            <div class="field">
              <label for="f-date">Tanggal perolehan</label>
              <input id="f-date" name="acquiredAt" type="date" value="${esc(d.acquiredAt)}" />
            </div>
          </div>
        </div>

        <!-- Bagian 3: Nilai & catatan -->
        <div class="form-section">
          <div class="form-section-title">Nilai &amp; catatan</div>
          <div class="form-grid">
            <div class="field">
              <label for="f-price">Harga per unit (Rp)</label>
              <input id="f-price" name="price" type="number" min="0" step="1000"
                     value="${d.price ?? 0}" placeholder="cth. 6500000" />
            </div>
            <div class="field">
              <label for="f-supplier">Pemasok / vendor</label>
              <input id="f-supplier" name="supplier" type="text"
                     value="${esc(d.supplier)}" placeholder="cth. PT Visual Jaya" />
            </div>
            <div class="field full">
              <label for="f-note">Catatan</label>
              <textarea id="f-note" name="note"
                        placeholder="cth. Perlu kalibrasi, stok menipis, dll.">${esc(d.note)}</textarea>
            </div>
          </div>
        </div>

        <div class="modal-foot">
          <button type="button" class="btn btn-ghost btn-lg" data-close>Batal</button>
          <button type="submit" class="btn btn-primary btn-lg">
            ${isEdit ? 'Simpan Perubahan' : 'Tambah Barang'}
          </button>
        </div>
      </form>
    </div>
  `);

  const form = $('#item-form', modal);
  const { close } = openModal(modal, { autofocus: $('#f-name', modal) });

  /* Toggle layak pakai */
  const toggle = $('#f-usable-toggle', modal);
  const hidden = $('#f-usable', modal);
  const label = $('#f-usable-label', modal);
  const flip = () => {
    const on = !toggle.classList.contains('on');
    toggle.classList.toggle('on', on);
    toggle.setAttribute('aria-checked', String(on));
    hidden.value = String(on);
    label.textContent = on ? 'Layak pakai' : 'Tidak layak';
  };
  toggle.addEventListener('click', flip);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);

    const payload = {
      name: String(fd.get('name') || '').trim(),
      locationId: String(fd.get('locationId') || ''),
      category: String(fd.get('category') || ''),
      brand: String(fd.get('brand') || '').trim(),
      model: String(fd.get('model') || '').trim(),
      serialNumber: String(fd.get('serialNumber') || '').trim(),
      condition: String(fd.get('condition') || ''),
      isUsable: fd.get('isUsable') === 'true',
      quantity: Number(fd.get('quantity')),
      unit: String(fd.get('unit') || 'unit').trim() || 'unit',
      productionYear: fd.get('productionYear') ? Number(fd.get('productionYear')) : null,
      expiryDate: String(fd.get('expiryDate') || ''),
      acquiredAt: String(fd.get('acquiredAt') || new Date().toISOString().slice(0, 10)),
      price: Number(fd.get('price') || 0),
      supplier: String(fd.get('supplier') || '').trim(),
      note: String(fd.get('note') || '').trim(),
    };

    const error = validateItemPayload(payload);
    if (error) {
      toast(error, 'error');
      return;
    }

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;

    try {
      if (isEdit) {
        await api.updateItem(item.id, payload);
        toast('Barang diperbarui', 'success', payload.name);
      } else {
        await api.createItem(payload);
        toast('Barang ditambahkan', 'success', payload.name);
      }
      close();
      bus.emit('data:reload');
    } catch (err) {
      toast(err.message || 'Gagal menyimpan', 'error');
      submitBtn.disabled = false;
    }
  });
}

/* =========================================================
   3. MODAL DETAIL BARANG
   ========================================================= */
function openItemDetail(item) {
  const exp = expiryStatus(item);
  const days = daysUntil(item.expiryDate);
  const loc = store.locationById(item.locationId);

  let expBadge = '';
  if (exp === 'expired') {
    expBadge = `<span class="badge badge-expired">Kadaluarsa ${Math.abs(days)} hari lalu</span>`;
  } else if (exp === 'expiring') {
    expBadge = `<span class="badge badge-expiring">Kadaluarsa ${days} hari lagi</span>`;
  } else if (exp === 'valid') {
    expBadge = '<span class="badge badge-usable">Berlaku</span>';
  }

  const emptyVal = (v) => (v === null || v === undefined || v === '')
    ? '<span class="value empty-val">—</span>'
    : null;
  const val = (v) => `<div class="value">${esc(v)}</div>`;

  const modal = el(`
    <div class="modal modal-detail" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div class="detail-hero">
        <button type="button" class="icon-btn sm detail-close" data-close aria-label="Tutup">${I.close}</button>
        <div class="badges">
          <span class="badge badge-cat badge-plain">${esc(item.category)}</span>
          <span class="badge ${conditionClass(item.condition)}">${esc(item.condition)}</span>
          <span class="badge ${item.isUsable ? 'badge-usable' : 'badge-unusable'} badge-plain">
            ${item.isUsable ? '✓ Layak pakai' : '✕ Tidak layak'}
          </span>
          ${expBadge}
        </div>
        <h2 id="detail-title">${esc(item.name)}</h2>
        ${(item.brand || item.model)
          ? `<p class="sub">${esc(item.brand || '')}${item.brand && item.model ? ' · ' : ''}${esc(item.model || '')}</p>`
          : ''}
        ${item.serialNumber ? `<div class="serial-line">Nomor seri: ${esc(item.serialNumber)}</div>` : ''}
      </div>

      <div class="detail-body">
        <div class="detail-section">
          <div class="detail-section-title">Jumlah &amp; nilai</div>
          <div class="detail-grid">
            <div class="detail-item">
              <div class="label">Jumlah</div>
              <div class="value big">${fmt(item.quantity)}
                <span class="unit-inline">${esc(item.unit)}</span>
              </div>
            </div>
            <div class="detail-item">
              <div class="label">Harga per unit</div>
              <div class="value big">${rupiah(item.price)}</div>
            </div>
            <div class="detail-item full">
              <div class="label">Total nilai</div>
              <div class="value big">${rupiah((item.price || 0) * item.quantity)}</div>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-section-title">Informasi barang</div>
          <div class="detail-grid">
            <div class="detail-item">
              <div class="label">Lokasi</div>
              ${loc ? val(loc.name) : '<span class="value empty-val">—</span>'}
            </div>
            <div class="detail-item">
              <div class="label">Kondisi</div>
              <div class="value"><span class="badge ${conditionClass(item.condition)}">${esc(item.condition)}</span></div>
            </div>
            <div class="detail-item">
              <div class="label">Merk</div>
              ${emptyVal(item.brand) || val(item.brand)}
            </div>
            <div class="detail-item">
              <div class="label">Model</div>
              ${emptyVal(item.model) || val(item.model)}
            </div>
            <div class="detail-item">
              <div class="label">Tahun produksi</div>
              ${emptyVal(item.productionYear) || val(item.productionYear)}
            </div>
            <div class="detail-item">
              <div class="label">Kadaluarsa</div>
              ${emptyVal(item.expiryDate) || val(formatDate(item.expiryDate))}
            </div>
            <div class="detail-item">
              <div class="label">Tanggal perolehan</div>
              ${emptyVal(item.acquiredAt) || val(formatDate(item.acquiredAt))}
            </div>
            <div class="detail-item">
              <div class="label">Pemasok</div>
              ${emptyVal(item.supplier) || val(item.supplier)}
            </div>
          </div>
        </div>

        ${item.note ? `
          <div class="detail-section">
            <div class="detail-section-title">Catatan</div>
            <div class="detail-item">
              <div class="value muted">${esc(item.note)}</div>
            </div>
          </div>` : ''}
      </div>

      <div class="detail-foot">
        <div class="meta">
          Dibuat ${formatDate(item.createdAt?.slice(0, 10))} ·
          Diubah ${formatDate(item.updatedAt?.slice(0, 10))}
        </div>
        <div class="right">
          <button type="button" class="btn btn-ghost btn-lg" data-edit>Ubah</button>
          <button type="button" class="btn btn-danger btn-lg" data-del>Hapus</button>
        </div>
      </div>
    </div>
  `);

  const { close } = openModal(modal);

  modal.querySelector('[data-edit]').addEventListener('click', () => {
    close();
    setTimeout(() => openItemForm(item), 220);
  });

  modal.querySelector('[data-del]').addEventListener('click', () => {
    close();
    setTimeout(() => {
      confirmModal({
        title: 'Hapus barang ini?',
        message: `Barang <strong>${esc(item.name)}</strong> akan dihapus permanen.`,
        onConfirm: async () => {
          await api.deleteItem(item.id);
          toast('Barang dihapus', 'success', item.name);
          bus.emit('data:reload');
        },
      });
    }, 220);
  });
}
