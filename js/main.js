/* Ikon garis (tanpa berkas luar) */
MM.icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${MM.ICONS[name]}"/></svg>`;
MM.ICONS = {
  dashboard: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6',
  materi: 'M12 6C10 4 7 4 3 5v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zm0 0v14',
  latihan: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M13 20h7',
  ujian: 'M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4l3 2M9 2h6',
  kalkulator: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  rumus: 'M17 5H7l6 7-6 7h10',
  pencapaian: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 21h8M10 17h4v4h-4z',
  riwayat: 'M3 12a9 9 0 109-9 9 9 0 00-7 3.5M3 3v4h4M12 7v5l4 2',
  profil: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  pengaturan: 'M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4',
  panduan: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 115 0c0 2-2.500 2-2.500 4M12 17h.01',
  menu: 'M4 7h16M4 12h16M4 17h16'
};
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
  /* Gambar ulang di rute yang sama (periksa jawaban, tandai soal) tidak boleh menggeser posisi gulir */
  const same = MM.lastHash === location.hash, y = window.scrollY;
  MM.lastHash = location.hash;
  el.innerHTML = ''; el.classList.remove('fade');
  if (!same) { void el.offsetWidth; el.classList.add('fade'); }
  MM.pages[name](el, sub, arg);
  if (same) window.scrollTo(0, y);
  MM.$$('[data-nav]').forEach(a => { const on = a.dataset.nav === name; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.classList.remove('menu-open');
};
MM.init = () => {
  MM.store.load(); MM.applyTheme();
  const link = n => `<a href="#/${n[0]}" data-nav="${n[0]}">${MM.icon(n[0])}${n[2]}</a>`;
  MM.$('#side nav').innerHTML = MM.NAV.map(link).join('');
  MM.$('#bottom').innerHTML = MM.NAV.slice(0, 4).map(link).join('') + '<button id="more">' + MM.icon('menu') + 'Lainnya</button>';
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
