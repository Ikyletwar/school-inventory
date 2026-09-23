/* =========================================================
   AUTH — login demo (admin/admin) via localStorage
   ========================================================= */
const AUTH_KEY = CONFIG.APP.storagePrefix + '-auth';
const CREDENTIALS = { username: 'admin', password: 'admin' };

const auth = {
  isLoggedIn() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')?.logged === true;
    } catch {
      return false;
    }
  },

  login(username, password) {
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      localStorage.setItem(AUTH_KEY, JSON.stringify({
        logged: true,
        user: username,
        at: new Date().toISOString(),
      }));
      return true;
    }
    return false;
  },

  logout() {
    localStorage.removeItem(AUTH_KEY);
  },

  user() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')?.user || 'admin';
    } catch {
      return 'admin';
    }
  },
};

/* ---- Overlay login ---- */
function showLogin() {
  const overlay = $('#login-overlay');
  overlay.hidden = false;
  overlay.classList.remove('closing');
  document.body.classList.add('locked');
  setTimeout(() => $('#login-user')?.focus(), 200);
}

function hideLogin() {
  const overlay = $('#login-overlay');
  overlay.classList.add('closing');
  document.body.classList.remove('locked');
  setTimeout(() => {
    overlay.hidden = true;
    overlay.classList.remove('closing');
  }, 300);
}

function showLoginError(message) {
  const box = $('#login-error');
  box.textContent = message;
  box.hidden = false;
  const card = $('.login-card');
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
}

function initAuth() {
  const form = $('#login-form');
  const userIn = $('#login-user');
  const passIn = $('#login-pass');
  const eyeBtn = $('#login-eye');
  const submit = $('.login-submit');
  const errBox = $('#login-error');
  const yearEl = $('#login-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Toggle lihat password */
  eyeBtn.addEventListener('click', () => {
    const revealed = eyeBtn.classList.toggle('show');
    passIn.type = revealed ? 'text' : 'password';
    eyeBtn.setAttribute('aria-label', revealed ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    passIn.focus();
  });

  /* Hilangkan pesan error saat mengetik */
  [userIn, passIn].forEach(inp => {
    inp.addEventListener('input', () => { errBox.hidden = true; });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errBox.hidden = true;

    const u = userIn.value.trim();
    const p = passIn.value;
    if (!u || !p) {
      showLoginError('Isi nama pengguna dan kata sandi.');
      return;
    }

    submit.classList.add('loading');
    submit.disabled = true;

    /* Delay kecil supaya terasa seperti memproses */
    setTimeout(() => {
      submit.classList.remove('loading');
      submit.disabled = false;

      if (auth.login(u, p)) {
        hideLogin();
        toast('Selamat datang!', 'success', `Masuk sebagai ${auth.user()}`);
        setTimeout(() => App.refresh(), 400);
      } else {
        showLoginError('Nama pengguna atau kata sandi salah. Coba admin / admin.');
        passIn.value = '';
        passIn.focus();
      }
    }, 400);
  });

  /* Logout */
  $('#logout-btn').addEventListener('click', () => {
    if (!confirm('Keluar dari aplikasi?')) return;
    auth.logout();
    showLogin();
    toast('Anda telah keluar', 'info');
  });

  /* Gate: tampilkan login jika belum masuk */
  if (auth.isLoggedIn()) {
    $('#login-overlay').hidden = true;
    document.body.classList.remove('locked');
  } else {
    showLogin();
  }
}
