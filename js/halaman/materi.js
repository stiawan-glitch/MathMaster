MM.matFilter = { q: '', kelas: null, d: '', for: null };
MM.pages.materi = function (el, id) {
  if (id) return MM.pages.topik(el, id);
  const F = MM.matFilter, my = MM.store.s.profile.kelas;
  /* Setiap halaman Materi dibuka, filter kembali ke kelas pengguna */
  F.for = my; F.kelas = String(my); F.q = ''; F.d = '';
  el.innerHTML = `<h1>Materi</h1><p class="muted">Menampilkan materi <b id="mscope"></b> · <span id="mcount"></span></p><div class="filters">
    <input class="input" id="mq" type="search" placeholder="Cari materi…" aria-label="Cari materi" value="${MM.esc(F.q)}">
    <select class="input" id="mk" aria-label="Filter kelas"><option value="">Semua kelas</option>${[7, 8, 9].map(k => `<option value="${k}" ${F.kelas == k ? 'selected' : ''}>Kelas ${k}${k === my ? ' (kelas saya)' : ''}</option>`).join('')}</select>
    <select class="input" id="md" aria-label="Filter kategori"><option value="">Semua kategori</option>${Object.entries(MM.DOMAINS).map(([k, d]) => `<option value="${k}" ${F.d === k ? 'selected' : ''}>${d.nama}</option>`).join('')}</select></div>
    <div id="mlist"></div>`;
  const draw = () => {
    const q = F.q.toLowerCase();
    const list = MM.TOPICS.filter(t => (!F.kelas || t.kelas == F.kelas) && (!F.d || t.d === F.d) && (!q || (t.nama + ' ' + t.konsep.join(' ')).toLowerCase().includes(q)));
    MM.$('#mscope').textContent = F.kelas ? 'Kelas ' + F.kelas + (F.kelas == my ? ' (kelasmu)' : '') : 'semua kelas';
    MM.$('#mcount').textContent = `${list.length} dari ${MM.TOPICS.length} materi`;
    MM.$('#mlist').innerHTML = Object.entries(MM.DOMAINS).map(([k, d]) => {
      const ts = list.filter(t => t.d === k); if (!ts.length) return '';
      return `<h2>${d.ikon} ${d.nama}</h2><div class="grid cards">${ts.map(t => {
        const st = MM.engine.topicStat(t.id);
        return `<a class="card topic" href="#/materi/${t.id}" style="--c:${d.warna}"><div class="row between"><span class="tag">Kelas ${t.kelas}</span><span class="tag">${MM.LEVELS[t.level]}</span></div><h3>${t.nama}</h3><small>${MM.store.s.studied[t.id] ? '✅ Sudah dipelajari' : 'Belum dipelajari'}${st.n ? ` · akurasi ${Math.round(st.acc * 100)}%` : ''}</small>${MM.bar(st.n ? Math.round(st.acc * 100) : 0, 'akurasi')}</a>`;
      }).join('')}</div>`;
    }).join('') || `<p class="empty">Tidak ada materi${F.kelas ? ' Kelas ' + F.kelas : ''} yang cocok. ${F.kelas ? 'Coba pilih “Semua kelas” atau ' : ''}ubah kata kunci pencarian.</p>`;
  };
  MM.$('#mq').oninput = e => { F.q = e.target.value; draw(); };
  MM.$('#mk').onchange = e => { F.kelas = e.target.value; draw(); };
  MM.$('#md').onchange = e => { F.d = e.target.value; draw(); };
  draw();
};
MM.pages.topik = function (el, id) {
  const t = MM.topic(id); if (!t) { location.hash = '#/materi'; return; }
  const s = MM.store.s, d = MM.DOMAINS[t.d], qs = MM.QUESTIONS.filter(q => q.t === id);
  s.lastTopic = id; MM.store.save();
  el.innerHTML = `<a href="#/materi">← Semua materi</a><h1>${t.nama}</h1>
  <p><span class="tag">${d.nama}</span> <span class="tag">Kelas ${t.kelas}</span> <span class="tag">Tingkat: ${MM.LEVELS[t.level]}</span></p>
  <div class="card"><h2>1. Penjelasan konsep</h2>${t.konsep.map(p => `<p>${p}</p>`).join('')}</div>
  <div class="card"><h2>2. Rumus penting</h2>${t.rumus.map(r => `<div class="formula">${r}</div>`).join('')}</div>
  <div class="card"><h2>3. Contoh soal & pembahasan</h2>${t.contoh.map((c, i) => `<div class="example"><p><b>Contoh ${i + 1}.</b> ${c.q}</p><button class="btn ghost" data-ex="${i}">Tampilkan langkah 1</button><ol></ol></div>`).join('')}</div>
  <div class="card"><h2>4. Ringkasan</h2><ul>${t.ringkasan.map(r => `<li>${r}</li>`).join('')}</ul></div>
  <div class="card"><h2>5. Latihan soal</h2><p>${qs.length} soal tersedia. Level yang disarankan untukmu: <b>${MM.LEVELS[MM.engine.targetLevel(id)]}</b>.</p>
  <div class="row"><button class="btn" id="practice">Mulai latihan</button><button class="btn ghost" id="done" ${s.studied[id] ? 'disabled' : ''}>${s.studied[id] ? '✅ Sudah dipelajari' : 'Tandai sudah dipelajari'}</button></div></div>`;
  MM.$$('[data-ex]', el).forEach(b => {
    let n = 0; const steps = t.contoh[b.dataset.ex].langkah;
    b.onclick = () => {
      const li = document.createElement('li'); li.textContent = steps[n++]; b.nextElementSibling.appendChild(li);
      if (n >= steps.length) b.remove(); else b.textContent = `Tampilkan langkah ${n + 1}`;
    };
  });
  MM.$('#practice').onclick = () => MM.startPractice(MM.engine.pick(qs, qs.length, true), t.nama);
  MM.$('#done').onclick = e => { if (MM.engine.study(id)) { MM.engine.sync(); e.target.disabled = true; e.target.textContent = '✅ Sudah dipelajari'; MM.toast('Materi ditandai selesai (+20 XP)'); } };
};
