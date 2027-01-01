/* Router dan inisialisasi */
MM.NAV = [['dashboard', '🏠', 'Dashboard'], ['materi', '📚', 'Materi'], ['latihan', '✍️', 'Latihan'], ['ujian', '⏱️', 'Simulasi'], ['kalkulator', '🧮', 'Kalkulator'], ['rumus', '📘', 'Rumus & Catatan'], ['pencapaian', '🏆', 'Pencapaian'], ['riwayat', '🕘', 'Riwayat'], ['profil', '👤', 'Profil'], ['pengaturan', '⚙️', 'Pengaturan'], ['panduan', '❓', 'Panduan']];
MM.applyTheme = () => {
  const g = MM.store.s.settings, dark = g.theme === 'dark' || (g.theme === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.font = g.font;
};
/* Profil wajib lengkap sebelum aplikasi bisa diakses */
MM.validProfile = p => !!(p && p.onboard === true && typeof p.nama === 'string' && p.nama.trim().length >= 2 && /\p{L}/u.test(p.nama) && [7, 8, 9].includes(p.kelas));
MM.onboarded = () => MM.validProfile(MM.store.s.profile);
MM.gateActive = () => !MM.onboarded();
MM.render = () => {
  const el = MM.$('#view');
  /* Gerbang profil: tanpa profil lengkap, semua rute dialihkan ke halaman onboarding */
  if (MM.gateActive()) {
    document.body.classList.add('gated'); document.body.classList.remove('menu-open');
    el.innerHTML = ''; void el.offsetWidth; el.classList.add('fade');
    MM.gate(el);
    return;
  }
  document.body.classList.remove('gated');
  const [page = 'dashboard', sub, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const name = MM.NAV.some(n => n[0] === page) ? page : 'dashboard';
  el.innerHTML = ''; el.classList.remove('fade'); void el.offsetWidth; el.classList.add('fade');
  MM.pages[name](el, sub, arg);
  MM.$$('[data-nav]').forEach(a => { const on = a.dataset.nav === name; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.classList.remove('menu-open');
};
MM.init = () => {
  MM.store.load(); MM.applyTheme();
  const link = n => `<a href="#/${n[0]}" data-nav="${n[0]}"><span aria-hidden="true">${n[1]}</span>${n[2]}</a>`;
  MM.$('#side nav').innerHTML = MM.NAV.map(link).join('');
  MM.$('#bottom').innerHTML = MM.NAV.slice(0, 4).map(link).join('') + '<button id="more"><span aria-hidden="true">☰</span>Lainnya</button>';
  MM.$('#more').onclick = () => document.body.classList.toggle('menu-open');
  MM.$('#scrim').onclick = () => document.body.classList.remove('menu-open');
  MM.$$('[data-theme-toggle]').forEach(b => b.onclick = () => { MM.store.s.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; MM.store.save(); MM.applyTheme(); });
  window.addEventListener('hashchange', () => { MM.closeModal(); MM.render(); window.scrollTo(0, 0); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { MM.closeModal(); document.body.classList.remove('menu-open'); } });
  if (MM.onboarded() && MM.store.s.exam && MM.store.s.exam.end <= Date.now()) { MM.exam.submit(true); MM.toast('Waktu simulasi sebelumnya habis; jawaban sudah dikumpulkan.'); }
  MM.render();
  setInterval(MM.exam.tick, 1000);
};
document.addEventListener('DOMContentLoaded', MM.init);
