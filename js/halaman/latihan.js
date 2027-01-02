MM.session = null;
MM.startPractice = function (list, label) {
  if (!list.length) return MM.toast('Tidak ada soal yang cocok dengan pilihan itu.');
  MM.session = { list, label, i: 0, res: [], perms: list.map(MM.permFor), vals: [], done: false };
  if (location.hash === '#/latihan/sesi') MM.render(); else location.hash = '#/latihan/sesi';
};
MM.qflags = q => {
  const s = MM.store.s;
  return `<div class="row"><button class="chip ${s.favs.includes(q.id) ? 'on' : ''}" data-flag="favs" aria-pressed="${s.favs.includes(q.id)}">⭐ Favorit</button><button class="chip ${s.hard.includes(q.id) ? 'on' : ''}" data-flag="hard" aria-pressed="${s.hard.includes(q.id)}">🚩 Sulit</button></div>`;
};
MM.bindFlags = el => MM.$$('[data-flag]', el).forEach(b => b.onclick = () => {
  const id = MM.session.list[MM.session.i].id, a = MM.store.s[b.dataset.flag], k = a.indexOf(id);
  if (k < 0) a.push(id); else a.splice(k, 1);
  MM.store.save(); b.classList.toggle('on', k < 0); b.setAttribute('aria-pressed', k < 0);
});
MM.pages.latihan = function (el, sub) {
  if (sub === 'sesi') return MM.pages.sesi(el);
  const s = MM.store.s, my = s.profile.kelas;
  const opt = (v, t, sel) => `<option value="${v}" ${sel ? 'selected' : ''}>${t}</option>`;
  el.innerHTML = `<h1>Latihan Soal</h1>
  <div class="card"><h2>Atur latihan</h2><p class="muted">Kelas disaring otomatis sesuai profilmu (Kelas ${my}). Pilih “Semua” bila ingin soal lintas kelas.</p><div class="filters">
    <label class="lbl">Kelas<select class="input" id="pk">${opt('', 'Semua kelas')}${[7, 8, 9].map(k => opt(k, 'Kelas ' + k, k === my)).join('')}</select></label>
    <label class="lbl">Kategori<select class="input" id="pd">${opt('', 'Semua')}${Object.entries(MM.DOMAINS).map(([k, d]) => opt(k, d.nama)).join('')}</select></label>
    <label class="lbl">Materi<select class="input" id="pt"></select></label>
    <label class="lbl">Tingkat<select class="input" id="pl">${opt('a', 'Adaptif')}${opt('', 'Campuran')}${opt(1, 'Mudah')}${opt(2, 'Sedang')}${opt(3, 'Sulit')}</select></label>
    <label class="lbl">Jenis soal<select class="input" id="pj">${opt('', 'Semua')}${opt('pg', 'Pilihan ganda A–D')}${opt('num', 'Isian angka')}${opt('mcma', 'PG kompleks (pilih semua)')}${opt('kat', 'Benar / Salah')}${opt('story', 'Soal cerita')}${opt('fig', 'Tabel, diagram, ilustrasi')}${opt('R', 'Penalaran')}</select></label>
    <label class="lbl">Jumlah<select class="input" id="pn">${[5, 10, 20, 30].map(n => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  </div><p class="muted" id="avail"></p><button class="btn block" id="go">Mulai latihan</button></div>
  <div class="grid two">
    <div class="card"><h2>⭐ Soal favorit (${s.favs.length})</h2><button class="btn ghost" id="favs" ${s.favs.length ? '' : 'disabled'}>Latih soal favorit</button></div>
    <div class="card"><h2>🚩 Soal sulit (${s.hard.length})</h2><button class="btn ghost" id="hard" ${s.hard.length ? '' : 'disabled'}>Latih soal sulit</button></div>
  </div>`;
  const v = id => MM.$('#' + id).value;
  const filtered = () => MM.QUESTIONS.filter(q => {
    const t = MM.topic(q.t), j = v('pj'), l = v('pl');
    return (!v('pd') || t.d === v('pd')) && (!v('pt') || q.t === v('pt')) && (!v('pk') || t.kelas == v('pk')) && (l === 'a' || !l || q.l == l) &&
      (!j || (j === 'story' ? q.story : j === 'fig' ? q.fig : j === 'R' ? q.k === 'R' : q.type === j));
  });
  const count = () => MM.$('#avail').textContent = `${filtered().length} soal tersedia dengan pilihan ini.`;
  const topics = () => { MM.$('#pt').innerHTML = opt('', 'Semua') + MM.TOPICS.filter(t => (!v('pd') || t.d === v('pd')) && (!v('pk') || t.kelas == v('pk'))).map(t => opt(t.id, t.nama)).join(''); };
  topics(); count();
  MM.$('#pd').onchange = () => { topics(); count(); };
  MM.$('#pk').onchange = () => { topics(); count(); };
  ['pt', 'pl', 'pj'].forEach(i => MM.$('#' + i).onchange = count);
  MM.$('#go').onclick = () => {
    const label = v('pt') ? MM.topic(v('pt')).nama : v('pd') ? MM.DOMAINS[v('pd')].nama : (v('pk') ? 'Kelas ' + v('pk') : 'Campuran');
    MM.startPractice(MM.engine.pick(filtered(), Number(v('pn')), v('pl') === 'a'), label);
  };
  ['favs', 'hard'].forEach(k => MM.$('#' + k).onclick = () => MM.startPractice(MM.shuffle(s[k].map(MM.question)), k === 'favs' ? 'Favorit' : 'Soal sulit'));
};
MM.pages.sesi = function (el) {
  const P = MM.session;
  if (!P) { location.hash = '#/latihan'; return; }
  if (P.done) {
    const b = P.res.filter(r => r === true).length, n = P.res.filter(r => r !== undefined).length;
    el.innerHTML = `<div class="card center"><h1>Latihan selesai 🎉</h1><div class="score">${P.nilai}</div><p>${b} benar dari ${n} soal yang dijawab</p><div class="row center">${n > b ? `<button class="btn" id="retry">Ulangi ${n - b} soal yang salah</button>` : ''}<a class="btn ${n > b ? 'ghost' : ''}" href="#/latihan">Latihan lagi</a><a class="btn ghost" href="#/dashboard">Dashboard</a></div></div>
    <div class="card"><h2>Pembahasan</h2>${P.list.map((q, i) => P.res[i] === undefined ? '' : MM.reviewItem(q, P.vals[i], P.res[i], i + 1, P.perms[i])).join('')}</div>`;
    if (n > b) MM.$('#retry').onclick = () => { MM.startPractice(P.list.filter((_, i) => P.res[i] === false), P.label.replace(/^Ulang: /, '').replace(/^/, 'Ulang: ')); window.scrollTo(0, 0); };
    return;
  }
  const q = P.list[P.i], locked = P.res[P.i] !== undefined;
  el.innerHTML = `<div class="row between"><h2>${MM.esc(P.label)} · ${P.i + 1}/${P.list.length}</h2><button class="btn ghost" id="finish">Akhiri</button></div>
  ${MM.bar(Math.round((P.i + (locked ? 1 : 0)) / P.list.length * 100), 'progres latihan')}
  <div class="card"><p class="qtags"><span class="tag">${MM.topic(q.t).nama}</span> <span class="tag">${MM.LEVELS[q.l]}</span> <span class="tag">${MM.COG[q.k]}</span></p>
  <div id="qbox"></div><div id="fb"></div><div class="qflags">${MM.qflags(q)}</div>
  <div class="actionbar">${locked ? `<button class="btn" id="next">${P.i + 1 < P.list.length ? 'Soal berikutnya →' : 'Lihat hasil'}</button>` : '<button class="btn" id="check">Periksa jawaban</button>'}</div></div>`;
  MM.mountQ(MM.$('#qbox'), q, P.perms[P.i], P.vals[P.i], locked, v => P.vals[P.i] = v);
  const inp = MM.$('#qbox .numin');
  if (inp && !locked) inp.onkeydown = e => { if (e.key === 'Enter') MM.$('#check').click(); };
  MM.bindFlags(el);
  if (locked) MM.$('#fb').innerHTML = MM.explain(q, P.perms[P.i], P.res[P.i]);
  const end = () => {
    const n = P.res.filter(r => r !== undefined).length;
    if (!n) { MM.session = null; location.hash = '#/latihan'; return; }
    const b = P.res.filter(r => r === true).length;
    P.nilai = Math.round(b / n * 100); P.done = true;
    MM.store.s.sessions.push({ ts: Date.now(), label: P.label, benar: b, total: n, nilai: P.nilai });
    if (n >= 5) MM.store.s.xp += 10; MM.engine.sync(); MM.render();
  };
  MM.$('#finish').onclick = end;
  if (locked) MM.$('#next').onclick = () => { if (P.i + 1 < P.list.length) { P.i++; MM.render(); window.scrollTo(0, 0); } else end(); };
  else MM.$('#check').onclick = () => {
    if (!MM.engine.answered(q, P.vals[P.i])) return MM.toast('Lengkapi jawabanmu dahulu.');
    if (q.type === 'num' && Number.isNaN(MM.parseNum(P.vals[P.i]))) return MM.toast('Tulis jawaban berupa angka atau pecahan.');
    P.res[P.i] = MM.engine.grade(q, P.vals[P.i]);
    MM.engine.record(q, P.res[P.i], 'latihan'); MM.engine.sync(); MM.render();
    MM.$('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
};
