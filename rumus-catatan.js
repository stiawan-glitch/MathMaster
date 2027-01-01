MM.rumus = { tab: 'lib', q: '', d: '', bm: false, note: null };
MM.pages.rumus = function (el) {
  const R = MM.rumus, s = MM.store.s;
  el.innerHTML = `<h1>Rumus & Catatan</h1><div class="tabs"><button class="chip ${R.tab === 'lib' ? 'on' : ''}" data-tab="lib">📘 Perpustakaan rumus</button><button class="chip ${R.tab === 'note' ? 'on' : ''}" data-tab="note">📝 Catatanku (${s.notes.length})</button></div><div id="rbody"></div>`;
  MM.$$('[data-tab]', el).forEach(b => b.onclick = () => { R.tab = b.dataset.tab; MM.render(); });
  const body = MM.$('#rbody');
  if (R.tab === 'lib') {
    body.innerHTML = `<div class="filters"><input class="input" id="rq" type="search" placeholder="Cari rumus…" aria-label="Cari rumus" value="${MM.esc(R.q)}"><select class="input" id="rd" aria-label="Kategori"><option value="">Semua kategori</option>${Object.entries(MM.DOMAINS).map(([k, d]) => `<option value="${k}" ${R.d === k ? 'selected' : ''}>${d.nama}</option>`).join('')}</select><button class="chip ${R.bm ? 'on' : ''}" id="rb">🔖 Hanya bookmark</button></div><div class="grid cards" id="rlist"></div>`;
    const draw = () => {
      const q = R.q.toLowerCase();
      const list = MM.FORMULAS.filter(f => (!R.d || f.d === R.d) && (!R.bm || s.bookmarks.includes(f.id)) && (!q || (f.nama + f.f + f.simbol).toLowerCase().includes(q)));
      MM.$('#rlist').innerHTML = list.map(f => `<div class="card"><div class="row between"><h3>${f.nama}</h3><button class="chip ${s.bookmarks.includes(f.id) ? 'on' : ''}" data-bm="${f.id}" aria-label="Bookmark ${f.nama}" aria-pressed="${s.bookmarks.includes(f.id)}">🔖</button></div><div class="formula">${f.f}</div><p><b>Simbol:</b> ${f.simbol}</p><p><b>Contoh:</b> ${f.contoh}</p></div>`).join('') || '<p class="empty">Tidak ada rumus yang cocok.</p>';
      MM.$$('[data-bm]', el).forEach(b => b.onclick = () => { const k = s.bookmarks.indexOf(b.dataset.bm); if (k < 0) s.bookmarks.push(b.dataset.bm); else s.bookmarks.splice(k, 1); MM.store.save(); draw(); });
    };
    MM.$('#rq').oninput = e => { R.q = e.target.value; draw(); };
    MM.$('#rd').onchange = e => { R.d = e.target.value; draw(); };
    MM.$('#rb').onclick = e => { R.bm = !R.bm; e.target.classList.toggle('on', R.bm); draw(); };
    draw();
    return;
  }
  const cur = s.notes.find(n => n.id === R.note);
  body.innerHTML = `<button class="btn" id="new">+ Catatan baru</button><div class="grid two"><div class="card">${s.notes.length ? s.notes.map(n => `<button class="item ${n.id === R.note ? 'on' : ''}" data-note="${n.id}"><div><b class="nt">${MM.esc(n.judul || 'Tanpa judul')}</b><small>${MM.fmtDate(n.ts)}</small></div></button>`).join('') : '<p class="empty">Belum ada catatan.</p>'}</div>
  <div class="card">${cur ? `<label class="lbl">Judul<input class="input" id="nj" maxlength="100" value="${MM.esc(cur.judul)}"></label><label class="lbl">Isi<textarea class="input" id="ni" rows="10" maxlength="20000">${MM.esc(cur.isi)}</textarea></label><div class="row between"><small id="saved" aria-live="polite">Tersimpan otomatis</small><button class="btn danger" id="del">Hapus</button></div>` : '<p class="empty">Pilih atau buat catatan.</p>'}</div></div>`;
  MM.$('#new').onclick = () => { const n = { id: 'n' + Date.now().toString(36), judul: '', isi: '', ts: Date.now() }; s.notes.unshift(n); R.note = n.id; MM.store.save(); MM.render(); };
  MM.$$('[data-note]', el).forEach(b => b.onclick = () => { R.note = b.dataset.note; MM.render(); });
  if (cur) {
    const save = () => {
      cur.judul = MM.$('#nj').value; cur.isi = MM.$('#ni').value; cur.ts = Date.now(); MM.store.save();
      MM.$('[data-note="' + cur.id + '"] .nt').textContent = cur.judul || 'Tanpa judul';
      MM.$('#saved').textContent = 'Tersimpan ' + new Date().toLocaleTimeString('id-ID');
    };
    MM.$('#nj').oninput = save; MM.$('#ni').oninput = save;
    MM.$('#del').onclick = () => MM.modal('Hapus catatan?', '<p>Catatan ini akan dihapus permanen.</p>', [{ t: 'Batal', c: 'ghost' }, { t: 'Hapus', c: 'danger', fn: () => { s.notes = s.notes.filter(n => n !== cur); R.note = null; MM.store.save(); MM.render(); } }]);
  }
};
