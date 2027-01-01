MM.pages.pencapaian = function (el) {
  const s = MM.store.s, E = MM.engine, lv = E.level(s.xp);
  el.innerHTML = `<h1>Pencapaian</h1><div class="card"><h2>Level ${lv.l}</h2><p>${s.xp} XP · ${E.streak()} hari streak</p>${MM.bar(E.pct(lv.have, lv.need), 'level')}<small>XP: soal benar pertama kali +10/15/20 (sesuai tingkat), diulang +2, materi +20, latihan minimal 5 soal +10, simulasi +50, misi +20–30.</small></div>
  <div class="grid cards">${E.ACH.map(a => { const [v, t] = a.prog(s), got = s.ach[a.id]; return `<div class="card badge ${got ? 'got' : ''}"><span>${a.ikon}</span><h3>${a.nama}</h3><p>${a.desc}</p>${got ? `<small>Diraih ${MM.fmtDate(got)}</small>` : MM.bar(E.pct(v, t), a.nama) + `<small>${a.id === 'accuracy' && s.answers.length < 20 ? `${s.answers.length}/20 jawaban` : `${v}/${t}`}</small>`}</div>`; }).join('')}</div>`;
};
MM.pages.riwayat = function (el) {
  const s = MM.store.s;
  el.innerHTML = `<h1>Riwayat</h1><div class="grid two"><div class="card"><h2>Latihan (${s.sessions.length})</h2>${s.sessions.length ? s.sessions.slice().reverse().slice(0, 50).map(x => `<div class="item"><div><b>${MM.esc(x.label)}</b><small>${MM.fmtDate(x.ts)} · ${x.benar}/${x.total} benar</small></div><span class="right-t">${x.nilai}</span></div>`).join('') : '<p class="empty">Belum ada latihan.</p>'}</div>
  <div class="card"><h2>Simulasi ujian (${s.exams.length})</h2>${MM.examHistory()}</div></div>
  <div class="card"><h2>Jawaban terakhir</h2>${s.answers.length ? s.answers.slice(-30).reverse().map(a => `<div class="item"><span>${a.ok ? '✅' : '❌'}</span><div><b>${MM.question(a.id).q}</b><small>${MM.topic(a.t).nama} · ${a.src} · ${MM.fmtDate(a.ts)}</small></div></div>`).join('') : '<p class="empty">Belum ada jawaban.</p>'}</div>`;
};
