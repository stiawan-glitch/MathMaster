MM.PACKAGES = [
  { id: 'a', nama: 'Paket A — Simulasi Lengkap', n: 30, menit: 75, desc: '30 soal dari 4 domain, 75 menit' },
  { id: 'b', nama: 'Paket B — Simulasi Singkat', n: 15, menit: 30, desc: '15 soal campuran, 30 menit' },
  { id: 'c', nama: 'Paket C — Tantangan', n: 20, menit: 45, desc: '20 soal tingkat sedang & sulit', f: q => q.l >= 2 }
].concat(Object.entries(MM.DOMAINS).map(([k, d]) => ({ id: k, nama: 'Fokus ' + d.nama, n: 10, menit: 20, desc: `10 soal ${d.nama}, 20 menit`, f: q => MM.topic(q.t).d === k })));
MM.examScope = ''; /* '' = semua kelas; 7/8/9 = hanya soal kelas itu */
MM.examPool = (p, kelas) => MM.QUESTIONS.filter(q => (p.f || (() => true))(q) && (!kelas || MM.topic(q.t).kelas == kelas));
MM.exam = {
  create(p, kelas) {
    const pool = MM.shuffle(MM.examPool(p, kelas));
    /* seimbang antar domain: ambil bergiliran */
    const g = {}; pool.forEach(q => (g[MM.topic(q.t).d] = g[MM.topic(q.t).d] || []).push(q));
    const groups = MM.shuffle(Object.values(g)), pick = [];
    while (pick.length < p.n && groups.some(a => a.length)) groups.forEach(a => { if (a.length && pick.length < p.n) pick.push(a.pop()); });
    const list = MM.shuffle(pick), perms = {};
    list.forEach(q => perms[q.id] = MM.permFor(q));
    const now = Date.now();
    MM.store.s.exam = { nama: p.nama, kelas: kelas || 0, ids: list.map(q => q.id), perms, ans: {}, flags: {}, i: 0, start: now, end: now + p.menit * 60000 };
    MM.store.save();
  },
  submit(auto) {
    const s = MM.store.s, x = s.exam; if (!x) return null;
    let benar = 0, salah = 0, kosong = 0; const topik = {}, review = [];
    x.ids.forEach(id => {
      const q = MM.question(id), val = x.ans[id], has = MM.engine.answered(q, val), ok = has && MM.engine.grade(q, val);
      const t = topik[q.t] || (topik[q.t] = { b: 0, t: 0 }); t.t++;
      if (!has) kosong++; else { if (ok) { benar++; t.b++; } else salah++; MM.engine.record(q, ok, 'ujian'); }
      review.push({ id, ok, val: has ? val : null });
    });
    const total = x.ids.length;
    const r = { ts: Date.now(), nama: x.nama, kelas: x.kelas || 0, total, benar, salah, kosong, nilai: Math.round(benar / total * 100), akurasi: MM.engine.pct(benar, benar + salah), waktu: Math.round((Math.min(Date.now(), x.end) - x.start) / 1000), auto: !!auto, topik, review };
    s.exams.push(r); if (s.exams.length > 50) s.exams.shift();
    s.exam = null; s.xp += 50; MM.engine.sync();
    return r;
  },
  tick() {
    const x = MM.store.s.exam; if (!x) return;
    const left = (x.end - Date.now()) / 1000;
    if (left <= 0) {
      MM.closeModal(); MM.exam.submit(true); MM.toast('Waktu habis. Jawaban dikumpulkan otomatis.');
      const h = '#/ujian/hasil/' + (MM.store.s.exams.length - 1);
      location.hash = h; return;
    }
    const t = MM.$('#timer'); if (t) { t.textContent = MM.fmtDur(Math.ceil(left)); t.classList.toggle('warn', left <= 300); }
  }
};
MM.pages.ujian = function (el, sub, arg) {
  if (sub === 'hasil') return MM.pages.hasil(el, Number(arg));
  const s = MM.store.s, x = s.exam;
  if (!x) {
    const sc = MM.examScope, my = s.profile.kelas, scN = sc ? Number(sc) : 0;
    el.innerHTML = `<h1>Simulasi Ujian TKA</h1><p class="muted">Latihan mandiri, bukan soal resmi. Nilai dihitung (benar ÷ jumlah soal) × 100 dan <b>bukan skala resmi TKA</b>. Soal kompleks dinilai benar hanya jika seluruh bagiannya tepat.</p>
    <div class="card"><label class="lbl" for="ek">Cakupan kelas soal</label><select class="input" id="ek"><option value="" ${sc === '' ? 'selected' : ''}>Semua kelas — Paket A mencakup 4 domain</option>${[7, 8, 9].map(k => `<option value="${k}" ${sc == k ? 'selected' : ''}>Kelas ${k}${k === my ? ' (kelas saya)' : ''}</option>`).join('')}</select><p class="muted">${scN ? `Soal dibatasi untuk Kelas ${scN}${scN === my ? ' sesuai profilmu' : ''}. Paket “Fokus” hanya tampil bila kelas itu punya materi di domain tersebut.` : 'Pilih kelasmu bila ingin simulasi khusus satu jenjang.'}</p></div>
    <div class="grid cards">${MM.PACKAGES.map(p => { const n = Math.min(p.n, MM.examPool(p, scN).length); return `<div class="card"><h3>${p.nama}</h3><p class="muted">${p.desc}</p><p class="muted">${n ? `${n} soal tersedia${n < p.n ? ' (dari ' + p.n + ')' : ''}` : 'Tidak ada soal untuk cakupan ini'}</p><button class="btn" data-pk="${p.id}" ${n ? '' : 'disabled'}>Mulai</button></div>`; }).join('')}</div>
    <div class="card"><h2>Riwayat simulasi</h2>${MM.examHistory()}</div>`;
    MM.$('#ek').onchange = e => { MM.examScope = e.target.value; MM.render(); };
    MM.$$('[data-pk]', el).forEach(b => b.onclick = () => {
      const p = MM.PACKAGES.find(p => p.id === b.dataset.pk), n = Math.min(p.n, MM.examPool(p, scN).length);
      if (!n) return;
      MM.modal(p.nama, `<p>${n} soal${scN ? ' Kelas ' + scN : ''}, ${p.menit} menit. Timer langsung berjalan dan tetap berjalan walau halaman ditutup.</p>`, [{ t: 'Batal', c: 'ghost' }, { t: 'Mulai sekarang', fn: () => { MM.exam.create(p, scN); MM.render(); } }]);
    });
    return;
  }
  const q = MM.question(x.ids[x.i]);
  const has = id => MM.engine.answered(MM.question(id), x.ans[id]);
  el.innerHTML = `<div class="exam-head"><div><b>${MM.esc(x.nama)}</b>${x.kelas ? ` <span class="tag">Kelas ${x.kelas}</span>` : ''}<br><small id="count"></small></div><div id="timer" role="timer" aria-label="Sisa waktu"></div></div>
  <div class="exam-wrap"><div class="card"><div class="row between"><h2>Soal ${x.i + 1} dari ${x.ids.length}</h2><button class="chip ${x.flags[q.id] ? 'on' : ''}" id="flag" aria-pressed="${!!x.flags[q.id]}">🔖 Tandai ditinjau</button></div>
  <div id="qbox"></div><div class="actionbar"><button class="btn ghost" id="prev" aria-label="Soal sebelumnya" ${x.i ? '' : 'disabled'}>←</button><button class="btn ghost" id="jump" aria-label="Lihat daftar nomor soal">▦ ${x.i + 1}/${x.ids.length}</button><button class="btn grow" id="next">${x.i < x.ids.length - 1 ? 'Berikutnya →' : 'Kumpulkan'}</button></div></div>
  <div class="card" id="numbers"><h3>Nomor soal</h3><div class="navgrid">${x.ids.map((id, i) => `<button class="nbtn" data-n="${i}">${i + 1}</button>`).join('')}</div>
  <p class="legend"><span><i class="k ans"></i>Dijawab</span><span><i class="k"></i>Belum</span><span><i class="k flg"></i>Ditinjau</span></p><button class="btn danger block" id="end">Kumpulkan ujian</button></div></div>`;
  const paint = () => {
    MM.$$('.nbtn', el).forEach((b, i) => { const id = x.ids[i]; b.className = 'nbtn' + (has(id) ? ' ans' : '') + (x.flags[id] ? ' flg' : '') + (i === x.i ? ' cur' : ''); b.setAttribute('aria-label', `Soal ${i + 1}, ${has(id) ? 'sudah' : 'belum'} dijawab${x.flags[id] ? ', ditandai' : ''}`); });
    MM.$('#count').textContent = `${x.ids.filter(has).length}/${x.ids.length} dijawab`;
  };
  MM.mountQ(MM.$('#qbox'), q, x.perms[q.id], x.ans[q.id], false, v => { x.ans[q.id] = v; MM.store.save(); paint(); });
  const go = i => { x.i = i; MM.store.save(); MM.render(); window.scrollTo(0, 0); };
  MM.$('#prev').onclick = () => go(x.i - 1);
  MM.$('#next').onclick = () => { if (x.i < x.ids.length - 1) go(x.i + 1); else MM.$('#end').click(); };
  MM.$('#jump').onclick = () => MM.$('#numbers').scrollIntoView({ behavior: 'smooth', block: 'center' });
  MM.$$('.nbtn', el).forEach(b => b.onclick = () => go(Number(b.dataset.n)));
  MM.$('#flag').onclick = () => { x.flags[q.id] = !x.flags[q.id]; MM.store.save(); MM.render(); };
  MM.$('#end').onclick = () => {
    const empty = x.ids.filter(id => !has(id)).length, fl = x.ids.filter(id => x.flags[id]).length;
    MM.modal('Akhiri ujian?', `<p>${empty} soal belum dijawab dan ${fl} soal masih ditandai. Setelah dikumpulkan, jawaban tidak bisa diubah.</p>`, [{ t: 'Kembali', c: 'ghost' }, { t: 'Ya, kumpulkan', c: 'danger', fn: () => { MM.exam.submit(false); location.hash = '#/ujian/hasil/' + (s.exams.length - 1); } }]);
  };
  paint(); MM.exam.tick();
};
MM.examHistory = () => {
  const e = MM.store.s.exams;
  return e.length ? e.map((r, i) => `<a class="item" href="#/ujian/hasil/${i}"><div><b>${MM.esc(r.nama)}${r.kelas ? ' · Kelas ' + r.kelas : ''}</b><small>${MM.fmtDate(r.ts)} · ${r.benar}/${r.total} benar · ${MM.fmtDur(r.waktu)}</small></div><span class="right-t">${r.nilai}</span></a>`).reverse().join('') : '<p class="empty">Belum ada simulasi.</p>';
};
MM.pages.hasil = function (el, i) {
  const r = MM.store.s.exams[i]; if (!r) { location.hash = '#/ujian'; return; }
  const ts = Object.entries(r.topik).filter(([k]) => MM.topic(k));
  const weak = ts.filter(([, v]) => v.b / v.t < 0.7).sort((a, b) => a[1].b / a[1].t - b[1].b / b[1].t);
  const st = (v, l) => `<div class="card stat"><strong>${v}</strong><small>${l}</small></div>`;
  const doms = Object.entries(MM.DOMAINS).map(([k, d]) => { const a = ts.filter(([t]) => MM.topic(t).d === k); return a.length ? { d, b: a.reduce((s, x) => s + x[1].b, 0), t: a.reduce((s, x) => s + x[1].t, 0) } : null; }).filter(Boolean);
  const row = (nama, b, t) => `<div class="mission"><div class="row between"><span>${nama}</span><small>${b}/${t} benar</small></div>${MM.bar(MM.engine.pct(b, t), nama)}</div>`;
  el.innerHTML = `<a href="#/ujian">← Simulasi</a><div class="card center"><h1>Hasil: ${MM.esc(r.nama)}</h1><div class="score">${r.nilai}</div><p class="muted">${r.kelas ? `Kelas ${r.kelas} · ` : ''}Nilai latihan, bukan skala resmi TKA.${r.auto ? ' Dikumpulkan otomatis karena waktu habis.' : ''}</p></div>
  <div class="grid stats">${st(r.benar, 'Benar')}${st(r.salah, 'Salah')}${st(r.kosong, 'Kosong')}${st(r.akurasi + '%', 'Akurasi (dari yang dijawab)')}${st(MM.fmtDur(r.waktu), 'Waktu pengerjaan')}</div>
  <div class="grid two"><div class="card"><h2>Analisis per domain</h2>${doms.map(x => row(x.d.nama, x.b, x.t)).join('')}<h3>Per materi</h3>${ts.map(([k, v]) => row(MM.topic(k).nama, v.b, v.t)).join('')}</div>
  <div class="card"><h2>Perlu diperbaiki</h2>${weak.length ? weak.slice(0, 5).map(([k, v]) => `<a class="item" href="#/materi/${k}"><div><b>${MM.topic(k).nama}</b><small>${v.b}/${v.t} benar. Pelajari ulang lalu latihan.</small></div></a>`).join('') : '<p>Hebat, semua materi di paket ini minimal 70% benar. Coba Paket C (Tantangan).</p>'}</div></div>
  <div class="card" id="review"><div class="row between"><h2>Pembahasan</h2>${r.benar < r.total ? '<button class="chip" id="onlyno" aria-pressed="false">Hanya salah & kosong</button>' : ''}</div>${r.review.map((v, n) => MM.reviewItem(MM.question(v.id), v.val, v.ok, n + 1)).join('')}</div>`;
  const only = MM.$('#onlyno');
  if (only) only.onclick = () => { const on = MM.$('#review').classList.toggle('only-no'); only.classList.toggle('on', on); only.setAttribute('aria-pressed', on); };
};
MM.valText = (q, v) => {
  if (v == null) return 'Kosong';
  if (q.type === 'num') return v;
  if (q.type === 'pg') return q.o[v] || '';
  if (q.type === 'mcma') return (Array.isArray(v) ? v : []).map(i => MM.options(q)[i]).join('; ');
  return (Array.isArray(v) ? v : []).map((b, i) => `${i + 1}) ${b ? 'Benar' : 'Salah'}`).join(', ');
};
