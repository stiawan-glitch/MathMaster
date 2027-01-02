MM.pages = MM.pages || {};
MM.bar = (p, label) => `<div class="progress" role="progressbar" aria-label="${label || 'progres'}" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, p)}%"></i></div>`;
MM.trend = function () {
  const s = MM.store.s, data = s.sessions.concat(s.exams).sort((a, b) => a.ts - b.ts).slice(-12);
  if (!data.length) return '<p class="empty">Belum ada nilai. Selesaikan satu latihan untuk melihat grafikmu.</p>';
  const X = i => 40 + (data.length === 1 ? 140 : i * 280 / (data.length - 1)), Y = v => 140 - v * 1.2;
  let h = '<svg class="chart" viewBox="0 0 340 165" role="img" aria-label="Grafik perkembangan nilai">';
  [0, 25, 50, 75, 100].forEach(v => h += `<line class="gl" x1="34" x2="330" y1="${Y(v)}" y2="${Y(v)}"/><text x="28" y="${Y(v) + 3}" text-anchor="end">${v}</text>`);
  h += `<polyline class="stroke" points="${data.map((d, i) => X(i) + ',' + Y(d.nilai)).join(' ')}"/>`;
  data.forEach((d, i) => h += `<circle class="dot" cx="${X(i)}" cy="${Y(d.nilai)}" r="4"><title>${MM.esc(d.label || d.nama)}: ${d.nilai}</title></circle><text x="${X(i)}" y="${Y(d.nilai) - 8}" text-anchor="middle">${d.nilai}</text>`);
  return h + `<text x="180" y="160" text-anchor="middle">${data.length} sesi terakhir (lama → baru)</text></svg>`;
};
MM.recList = list => list.length ? list.map(r => { const t = MM.topic(r.id); return `<a class="item" href="#/materi/${t.id}"><span class="tag ${r.jenis}">${r.jenis}</span><div><b>${t.nama}</b><small>${r.alasan}</small></div></a>`; }).join('') : '<p class="empty">Semua materi sudah dipelajari dan belum ada kelemahan. Coba simulasi ujian!</p>';
MM.activity = n => {
  const s = MM.store.s;
  const a = s.sessions.map(x => ({ ts: x.ts, t: `Latihan ${x.label}`, v: `Nilai ${x.nilai}` }))
    .concat(s.exams.map(x => ({ ts: x.ts, t: x.nama, v: `Nilai ${x.nilai}` })))
    .concat(Object.keys(s.studied).map(k => ({ ts: s.studied[k], t: `Mempelajari ${MM.topic(k).nama}`, v: '+20 XP' })))
    .sort((x, y) => y.ts - x.ts).slice(0, n);
  return a.length ? a.map(x => `<div class="item"><div><b>${MM.esc(x.t)}</b><small>${MM.fmtDate(x.ts)}</small></div><span class="right-t">${x.v}</span></div>`).join('') : '<p class="empty">Belum ada aktivitas.</p>';
};
MM.pages.dashboard = function (el) {
  const s = MM.store.s, E = MM.engine, st = E.stats(), lv = E.level(s.xp), recs = E.recommendations();
  const kelas = s.profile.kelas, tks = MM.TOPICS.filter(t => t.kelas === kelas);
  const studiedK = tks.filter(t => s.studied[t.id]).length;
  const next = s.lastTopic && !s.studied[s.lastTopic] ? s.lastTopic : (recs[0] || {}).id || (tks[0] || MM.TOPICS[0]).id;
  const day = s.days[MM.dayKey()] || { q: 0, ok: 0, m: 0 }, wk = E.weekly();
  const stat = (ik, v, l) => `<div class="card stat"><span>${ik}</span><strong>${v}</strong><small>${l}</small></div>`;
  el.innerHTML = `
  <section class="hero"><div><span class="hero-badge">Kelas ${kelas}</span><h1>Halo, ${MM.esc(s.profile.nama)} 👋</h1><p>Level ${lv.l} · ${s.xp} XP</p>${MM.bar(E.pct(lv.have, lv.need), 'XP ke level berikutnya')}<small>${lv.need - lv.have} XP lagi ke level ${lv.l + 1}</small></div>
    <a class="btn light" id="continue" href="#/materi/${next}">Lanjutkan belajar: ${MM.topic(next).nama} →</a></section>
  ${s.exam ? '<a class="banner" href="#/ujian">⏱️ Ada simulasi yang sedang berjalan. Ketuk untuk melanjutkan.</a>' : ''}
  <div class="quick">
    <button type="button" id="quick"><i>${MM.icon('latihan')}</i>Latihan 10 soal</button>
    <a href="#/ujian"><i>${MM.icon('ujian')}</i>Simulasi TKA</a>
    <a href="#/rumus"><i>${MM.icon('rumus')}</i>Rumus</a>
  </div>
  <div class="grid stats">
    ${stat('📚', `${studiedK}/${tks.length}`, `Materi kelas ${kelas}`)}${stat('✍️', st.answered, 'Soal dikerjakan')}${stat('🎯', st.answered ? st.akurasi + '%' : '–', 'Akurasi jawaban')}${stat('📈', st.rata == null ? '–' : st.rata, 'Rata-rata nilai')}${stat('🔥', st.streak + ' hari', 'Streak belajar')}
  </div>
  <div class="grid two">
    <div class="card"><h2>Perkembangan nilai</h2>${MM.trend()}</div>
    <div class="card"><h2>Rekomendasi berikutnya</h2>${MM.recList(recs.slice(0, 4))}</div>
    <div class="card"><h2>Misi harian</h2>${E.MISSIONS.map(m => { const v = Math.min(m.val(day), m.target); return `<div class="mission"><div class="row between"><span>${v >= m.target ? '✅' : '⬜'} ${m.nama}</span><small>${v}/${m.target} · +${m.xp} XP</small></div>${MM.bar(E.pct(v, m.target), m.nama)}</div>`; }).join('')}
      <h3>Target mingguan</h3><div class="row between"><span>${wk} / ${s.settings.weekly} soal</span><a href="#/pengaturan">Ubah</a></div>${MM.bar(E.pct(wk, s.settings.weekly), 'target mingguan')}</div>
    <div class="card"><h2>Aktivitas terakhir</h2>${MM.activity(5)}</div>
  </div>`;
  MM.$('#quick').onclick = () => MM.startPractice(MM.engine.pick(MM.QUESTIONS.filter(q => MM.topic(q.t).kelas === kelas), 10, true), 'Latihan cepat');
};
