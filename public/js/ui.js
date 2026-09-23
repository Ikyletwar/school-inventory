/* =========================================================
   UI — komponen generik yang bisa dipakai fitur apa pun:
   toast, modal, konfirmasi, counter angka.
   ========================================================= */

/* ---- Toast ---- */
function toast(message, type = 'success', sub = '') {
  const node = el(`
    <div class="toast ${type}" role="status">
      <div class="toast-dot"></div>
      <div class="toast-body">
        <div class="toast-title">${esc(message)}</div>
        ${sub ? `<div class="toast-desc">${esc(sub)}</div>` : ''}
      </div>
    </div>
  `);
  $('#toast-root').appendChild(node);
  setTimeout(() => {
    node.classList.add('leaving');
    node.addEventListener('animationend', () => node.remove(), { once: true });
    setTimeout(() => node.remove(), 300);
  }, 3200);
}

/* ---- Modal dasar ---- */
function openModal(contentEl, { autofocus = null } = {}) {
  const backdrop = el('<div class="modal-overlay"></div>');
  backdrop.appendChild(contentEl);
  $('#modal-root').appendChild(backdrop);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.classList.add('closing');
    document.removeEventListener('keydown', onKey);
    const finish = () => backdrop.remove();
    backdrop.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 320);
  };

  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);

  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  contentEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
  });

  if (autofocus) setTimeout(() => autofocus.focus(), 120);
  return { close, backdrop };
}

/* ---- Modal konfirmasi (hapus dsb.) ---- */
function confirmModal({ title, message, confirmLabel = 'Hapus', onConfirm }) {
  const body = el(`
    <div class="modal modal-confirm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <div class="confirm-body">
        <div class="confirm-ico">${I.trash}</div>
        <div class="confirm-text">
          <h2 id="confirm-title">${esc(title)}</h2>
          <p>${message}</p>
        </div>
      </div>
      <div class="confirm-foot">
        <button type="button" class="btn btn-ghost btn-lg" data-close>Batal</button>
        <button type="button" class="btn btn-danger btn-lg" data-confirm>${esc(confirmLabel)}</button>
      </div>
    </div>
  `);
  const { close } = openModal(body);

  body.querySelector('[data-confirm]').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Menghapus…';
    try {
      await onConfirm();
      close();
    } catch (err) {
      toast(err.message || 'Gagal menghapus', 'error');
      btn.disabled = false;
      btn.textContent = original;
    }
  });
}

/* ---- Animasi angka (statistik) ---- */
function animateNumber(node, target, asCurrency = false) {
  if (!node) return;
  const from = Number(node.dataset.value || 0);
  const duration = 650;
  const start = performance.now();
  cancelAnimationFrame(node._raf);

  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const value = Math.round(from + (target - from) * eased);
    node.textContent = asCurrency ? rupiah(value) : fmt(value);
    if (p < 1) node._raf = requestAnimationFrame(tick);
  };

  node.dataset.value = target;
  node._raf = requestAnimationFrame(tick);
}

/* ---- Efek ripple pada tombol ---- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn, .icon-btn');
  if (!btn || btn.disabled) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const span = document.createElement('span');
  span.className = 'ripple';
  span.style.width = span.style.height = `${size}px`;
  span.style.left = `${e.clientX - rect.left - size / 2}px`;
  span.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(span);
  setTimeout(() => span.remove(), 700);
});
