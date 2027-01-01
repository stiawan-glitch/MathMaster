/* Aturan validasi nama yang dipakai di gerbang profil dan halaman Profil */
MM.nameError = v => {
  v = String(v == null ? '' : v).trim();
  if (!v) return 'Nama tidak boleh kosong.';
  if (v.length < 2) return 'Nama minimal 2 huruf.';
  if (!/\p{L}/u.test(v)) return 'Nama harus mengandung huruf.';
  return '';
};
MM.fieldError = (input, box, msg) => {
  if (msg) { box.textContent = msg; box.hidden = false; if (input) { input.setAttribute('aria-invalid', 'true'); input.classList.add('invalid'); } }
  else { box.hidden = true; box.textContent = ''; if (input) { input.removeAttribute('aria-invalid'); input.classList.remove('invalid'); } }
};
/* Halaman gerbang profil (onboarding wajib sebelum aplikasi bisa dipakai) */
MM.gate = function (el) {
  const KELAS = [[7, 'Bilangan, aljabar dasar, geometri & data'], [8, 'Aljabar, Pythagoras, bangun ruang, statistika'], [9, 'Pangkat, kesebangunan, peluang, transformasi']];
  el.innerHTML = `<div class="gate"><div class="gate-card">
    <div class="gate-logo"><span class="gate-mark" aria-hidden="true">∑</span><span><b>MathMaster</b><small>Persiapan TKA SMP/MTs</small></span></div>
    <h1>Halo! Kenalan dulu, yuk 👋</h1>
    <p class="muted">Isi nama dan kelasmu supaya materi, latihan, dan simulasi bisa disesuaikan dengan jenjangmu.</p>
    <form id="gateForm" novalidate autocomplete="off">
      <label class="lbl" for="gn">Nama panggilan</label>
      <input class="input" id="gn" name="nama" maxlength="40" placeholder="mis. Mirza" autocomplete="given-name" enterkeyhint="next" aria-describedby="gnErr">
      <p class="err" id="gnErr" role="alert" hidden></p>
      <fieldset class="kelas-pick" aria-describedby="gkErr">
        <legend>Kelas</legend>
        <div class="kelas-grid">${KELAS.map(([k, d]) => `<label class="kelas-opt"><input type="radio" name="kelas" value="${k}"><span class="kelas-card"><b>Kelas ${k}</b><small>${d}</small></span></label>`).join('')}</div>
      </fieldset>
      <p class="err" id="gkErr" role="alert" hidden></p>
      <button class="btn gate-btn block" type="submit">Mulai belajar →</button>
    </form>
    <p class="gate-foot">🔒 Tanpa akun, tanpa internet. Data tersimpan hanya di browser ini.</p>
  </div></div>`;
  const form = MM.$('#gateForm'), nm = MM.$('#gn'), errN = MM.$('#gnErr'), errK = MM.$('#gkErr');
  const chosen = () => { const r = form.querySelector('input[name="kelas"]:checked'); return r ? Number(r.value) : 0; };
  nm.oninput = () => { if (nm.getAttribute('aria-invalid')) MM.fieldError(nm, errN, MM.nameError(nm.value)); };
  nm.onblur = () => { if (nm.value.trim()) MM.fieldError(nm, errN, MM.nameError(nm.value)); };
  form.onchange = e => { if (e.target.name === 'kelas') MM.fieldError(null, errK, ''); };
  form.onsubmit = e => {
    e.preventDefault();
    const ne = MM.nameError(nm.value), k = chosen(), ke = k ? '' : 'Pilih kelasmu dulu (7, 8, atau 9).';
    MM.fieldError(nm, errN, ne); MM.fieldError(null, errK, ke);
    if (ne) { nm.focus(); return; }
    if (ke) { const r = form.querySelector('input[name="kelas"]'); if (r) r.focus(); return; }
    MM.store.s.profile = { nama: nm.value.trim(), kelas: k, sekolah: MM.store.s.profile.sekolah || '', onboard: true };
    MM.store.save();
    MM.toast(`Selamat datang, ${MM.store.s.profile.nama}! 👋`);
    if (location.hash && location.hash !== '#/dashboard') location.hash = '#/dashboard'; else { MM.render(); window.scrollTo(0, 0); }
  };
};
/* Keluar / ganti profil: profil dikosongkan, progres belajar tetap disimpan */
MM.logout = function () {
  const s = MM.store.s;
  s.profile = { nama: '', kelas: 0, sekolah: '', onboard: false };
  MM.session = null; MM.matFilter && (MM.matFilter.for = null);
  MM.store.save();
  if (location.hash && location.hash !== '#/dashboard') location.hash = '#/dashboard'; else MM.render();
  window.scrollTo(0, 0);
  MM.toast('Kamu sudah keluar. Isi profil untuk masuk lagi.');
};
MM.pages.profil = function (el) {
  const s = MM.store.s, st = MM.engine.stats(), lv = MM.engine.level(s.xp), p = s.profile;
  el.innerHTML = `<h1>Profil</h1>
  <div class="card profile-head"><div class="avatar" aria-hidden="true">${MM.esc(p.nama.charAt(0).toUpperCase())}</div><div><h2>${MM.esc(p.nama)}</h2><p class="muted">Kelas ${p.kelas}${p.sekolah ? ' · ' + MM.esc(p.sekolah) : ''} · Level ${lv.l} · ${s.xp} XP</p></div></div>
  <form class="card" id="pf" novalidate>
  <h2>Ubah profil</h2>
  <label class="lbl" for="nm">Nama<input class="input" id="nm" maxlength="40" required autocomplete="given-name" value="${MM.esc(p.nama)}" aria-describedby="nmErr"></label>
  <p class="err" id="nmErr" role="alert" hidden></p>
  <label class="lbl" for="kl">Kelas<select class="input" id="kl">${[7, 8, 9].map(k => `<option value="${k}" ${k === p.kelas ? 'selected' : ''}>Kelas ${k}</option>`).join('')}</select></label>
  <label class="lbl" for="sk">Sekolah (opsional)<input class="input" id="sk" maxlength="60" value="${MM.esc(p.sekolah)}"></label>
  <button class="btn" type="submit">Simpan profil</button></form>
  <div class="card"><h2>Ringkasan belajar</h2><p>${st.studied} materi dipelajari · ${st.answered} soal dikerjakan · akurasi ${st.answered ? st.akurasi + '%' : '–'} · ${st.streak} hari streak</p></div>
  <div class="card"><h2>Ganti profil</h2><p class="muted">Keluar dari profil ini, lalu isi nama dan kelas lagi. Progres belajar tetap tersimpan di perangkat ini.</p><button class="btn ghost" id="logout">🚪 Keluar / ganti profil</button></div>`;
  const nm = MM.$('#nm'), errN = MM.$('#nmErr');
  nm.oninput = () => { if (nm.getAttribute('aria-invalid')) MM.fieldError(nm, errN, MM.nameError(nm.value)); };
  MM.$('#pf').onsubmit = e => {
    e.preventDefault();
    const ne = MM.nameError(nm.value);
    MM.fieldError(nm, errN, ne);
    if (ne) { nm.focus(); return; }
    const dulu = s.profile.kelas;
    s.profile = { nama: nm.value.trim(), kelas: Number(MM.$('#kl').value), sekolah: MM.$('#sk').value.trim().slice(0, 60), onboard: true };
    MM.store.save();
    MM.toast(dulu !== s.profile.kelas ? `Profil tersimpan. Filter materi & latihan disesuaikan ke Kelas ${s.profile.kelas}.` : 'Profil tersimpan');
    MM.render();
  };
  MM.$('#logout').onclick = () => MM.modal('Keluar / ganti profil?', '<p>Kamu akan kembali ke halaman isi profil. Progres belajar tetap tersimpan di perangkat ini.' + (s.exam ? ' Simulasi yang sedang berjalan juga tetap tersisa dan bisa dilanjutkan setelah masuk lagi.' : '') + '</p>', [{ t: 'Batal', c: 'ghost' }, { t: 'Keluar', c: 'danger', fn: () => { MM.logout(); } }]);
};
