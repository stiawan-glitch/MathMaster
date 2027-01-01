MM.pages.pengaturan = function (el) {
  const g = MM.store.s.settings;
  const sel = (id, label, opts, v) => `<label class="lbl">${label}<select class="input" id="${id}">${opts.map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('')}</select></label>`;
  const p = MM.store.s.profile;
  el.innerHTML = `<h1>Pengaturan</h1>
  <div class="card"><h2>Profil</h2><p><b>${MM.esc(p.nama)}</b> · Kelas ${p.kelas}${p.sekolah ? ' · ' + MM.esc(p.sekolah) : ''}</p><p class="muted">Materi, latihan, dan simulasi otomatis difilter sesuai kelasmu (bisa diubah ke kelas lain kapan saja).</p><div class="row"><a class="btn ghost" href="#/profil">✏️ Ubah profil</a><button class="btn ghost" id="lo">🚪 Keluar / ganti profil</button></div></div>
  <div class="card"><h2>Tampilan & target</h2>${sel('th', 'Tema', [['system', 'Ikuti perangkat'], ['light', 'Terang'], ['dark', 'Gelap']], g.theme)}${sel('fs', 'Ukuran teks', [['normal', 'Normal'], ['besar', 'Besar']], g.font)}<label class="lbl">Target mingguan (soal)<input class="input" id="wk" type="number" min="10" max="1000" value="${g.weekly}"></label></div>
  <div class="card"><h2>Data belajar</h2><p class="muted">Data tersimpan hanya di browser ini. Ekspor secara berkala sebagai cadangan.</p><div class="row"><button class="btn" id="exp">⬇️ Ekspor JSON</button><label class="btn ghost" for="imp">⬆️ Impor JSON</label><input type="file" id="imp" accept=".json,application/json" hidden></div></div>
  <div class="card"><h2>Zona bahaya</h2><button class="btn danger" id="rst">Reset semua progres</button></div>`;
  const set = () => { g.theme = MM.$('#th').value; g.font = MM.$('#fs').value; g.weekly = Math.min(1000, Math.max(10, Number(MM.$('#wk').value) || 100)); MM.$('#wk').value = g.weekly; MM.store.save(); MM.applyTheme(); };
  ['th', 'fs', 'wk'].forEach(i => MM.$('#' + i).onchange = set);
  MM.$('#lo').onclick = () => MM.modal('Keluar / ganti profil?', '<p>Kamu akan kembali ke halaman isi profil. Progres belajar tetap tersimpan di perangkat ini.</p>', [{ t: 'Batal', c: 'ghost' }, { t: 'Keluar', c: 'danger', fn: () => { MM.logout(); } }]);
  MM.$('#exp').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([MM.store.exportJSON()], { type: 'application/json' }));
    a.download = `mathmaster-progres-${MM.dayKey()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    MM.toast('Berkas progres diunduh');
  };
  MM.$('#imp').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    MM.modal('Impor progres?', '<p>Data saat ini akan diganti dengan isi berkas.</p>', [{ t: 'Batal', c: 'ghost' }, { t: 'Impor', fn: () => { file.text().then(t => { MM.store.importJSON(t); MM.applyTheme(); MM.session = null; MM.render(); MM.toast('Progres berhasil diimpor'); }).catch(err => MM.toast('Gagal impor: ' + (err instanceof SyntaxError ? 'berkas bukan JSON valid' : err.message))); } }]);
    e.target.value = '';
  };
  MM.$('#rst').onclick = () => MM.modal('Reset semua progres?', '<p>Semua profil, riwayat, catatan, dan lencana akan dihapus. Ketik <b>RESET</b> untuk melanjutkan.</p><input class="input" id="conf" aria-label="Ketik RESET">', [{ t: 'Batal', c: 'ghost' }, { t: 'Hapus semua', c: 'danger', fn: () => { if (MM.$('#conf').value.trim() !== 'RESET') { MM.toast('Ketik RESET dengan huruf besar.'); return false; } MM.store.reset(); MM.session = null; MM.matFilter && (MM.matFilter.for = null); MM.applyTheme(); MM.render(); MM.toast('Semua data direset. Isi profil lagi untuk mulai.'); } }]);
};
MM.pages.panduan = function (el) {
  const g = [['Mulai', 'Saat pertama membuka aplikasi, isi dulu nama dan kelas (7/8/9). Profil bisa diubah kapan saja di menu Profil, dan bisa keluar/ganti profil lewat Profil atau Pengaturan.'], ['Belajar', 'Buka Materi, baca konsep, buka langkah contoh, lalu “Tandai sudah dipelajari”.'], ['Latihan', 'Pilih kategori, materi, dan tingkat; Kelas otomatis memakai kelasmu (bisa diganti ke Semua). Mode Adaptif memilih level sesuai hasilmu. Tandai soal Favorit atau Sulit untuk diulang.'], ['Simulasi', 'Pilih cakupan kelas (Semua atau kelasmu), lalu pilih paket. Timer tetap berjalan walau halaman ditutup, dan jawaban dikumpulkan otomatis saat waktu habis.'], ['Jawaban angka', 'Boleh bulat (12), desimal (0,75), atau pecahan (3/4).'], ['Kalkulator', 'Setiap hasil disertai langkah pengerjaan.'], ['Cadangan', 'Pengaturan → Ekspor JSON. Menghapus data browser akan menghapus progres.']];
  el.innerHTML = `<h1>Panduan</h1><div class="card">${g.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}</div>
  <div class="card"><h2>Tentang TKA Matematika SMP</h2><p>Susunan materi mengacu pada elemen Kerangka Asesmen TKA (Peraturan Kepala BSKAP No. 047/H/AN/2025): Bilangan, Aljabar, Geometri dan Pengukuran, serta Data dan Peluang. Bentuk soal: pilihan ganda, pilihan ganda kompleks, dan kategori Benar/Salah.</p><p>Aplikasi ini juga memuat materi penunjang. Semua soal adalah buatan sendiri untuk latihan, <b>bukan soal resmi atau bocoran TKA</b>. Cek informasi terbaru di situs Pusmendik Kemendikdasmen.</p></div>`;
};
