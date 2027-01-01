/* Penilaian, statistik, adaptif, gamifikasi */
MM.engine = (function () {
  const S = () => MM.store.s;
  function grade(q, val) {
    if (val == null) return false;
    if (q.type === 'pg') return val === 0; /* indeks asli; 0 = kunci */
    if (q.type === 'num') { const v = MM.parseNum(val); return Math.abs(v - q.a) < 1e-6; }
    if (q.type === 'mcma') { const n = q.benar.length; return Array.isArray(val) && val.length === n && val.every(i => i < n); }
    return Array.isArray(val) && val.length === q.s.length && q.s.every((x, i) => val[i] === x[1]);
  }
  const answered = (q, val) => {
    if (val == null) return false;
    if (q.type === 'num') return String(val).trim() !== '';
    if (q.type === 'mcma') return val.length > 0;
    if (q.type === 'kat') return q.s.every((x, i) => typeof val[i] === 'boolean');
    return true;
  };
  const today = () => { const k = MM.dayKey(); return S().days[k] || (S().days[k] = { q: 0, ok: 0, m: 0 }); };

  function record(q, ok, src) {
    const s = S();
    s.answers.push({ id: q.id, t: q.t, ok, ts: Date.now(), src });
    if (s.answers.length > 5000) s.answers.splice(0, s.answers.length - 5000);
    const d = today(); d.q++; if (ok) d.ok++;
    if (ok) {
      if (!s.solved[q.id]) { s.solved[q.id] = 1; s.xp += 5 + q.l * 5; }
      else s.xp += 2;
    }
  }
  function study(topicId) {
    const s = S();
    if (s.studied[topicId]) return false;
    s.studied[topicId] = Date.now(); s.xp += 20; today().m++;
    return true;
  }
  function streak() {
    const d = new Date(), active = k => { const x = S().days[k]; return x && (x.q > 0 || x.m > 0); };
    if (!active(MM.dayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (active(MM.dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  function stats() {
    const s = S(), benar = s.answers.filter(a => a.ok).length;
    const scores = s.sessions.concat(s.exams);
    return { studied: Object.keys(s.studied).length, answered: s.answers.length, benar, akurasi: pct(benar, s.answers.length), rata: scores.length ? Math.round(scores.reduce((t, x) => t + x.nilai, 0) / scores.length) : null, streak: streak() };
  }
  function topicStat(id, last) {
    let a = S().answers.filter(x => x.t === id);
    const all = a.length; if (last) a = a.slice(-last);
    const b = a.filter(x => x.ok).length;
    return { n: a.length, all, benar: b, acc: a.length ? b / a.length : null };
  }
  function targetLevel(id) {
    const st = topicStat(id, 8);
    if (st.n < 3) return 1;
    if (st.acc >= 0.8) return st.n >= 6 ? 3 : 2;
    return st.acc < 0.5 ? 1 : 2;
  }
  function recommendations() {
    const s = S(), kelas = s.profile.kelas, out = [];
    const info = MM.TOPICS.map(t => ({ t, st: topicStat(t.id, 10) }));
    info.filter(x => x.st.n >= 3 && x.st.acc < 0.65).sort((a, b) => a.st.acc - b.st.acc).slice(0, 3).forEach(x =>
      out.push({ id: x.t.id, jenis: 'perbaiki', alasan: `Akurasi ${Math.round(x.st.acc * 100)}% pada ${x.st.n} jawaban terakhir. ${x.st.acc < 0.5 ? 'Pelajari lagi konsep dasarnya, lalu latihan soal mudah.' : 'Latih lagi sampai lebih mantap.'}` }));
    info.filter(x => x.st.n >= 5 && x.st.acc >= 0.8).sort((a, b) => b.st.acc - a.st.acc).slice(0, 2).forEach(x =>
      out.push({ id: x.t.id, jenis: 'tantangan', alasan: `Kamu menguasai materi ini (${Math.round(x.st.acc * 100)}%). Coba soal tingkat ${MM.LEVELS[targetLevel(x.t.id)].toLowerCase()}.` }));
    const baru = info.filter(x => !s.studied[x.t.id]).sort((a, b) => (a.t.kelas > kelas) - (b.t.kelas > kelas) || Math.abs(a.t.kelas - kelas) - Math.abs(b.t.kelas - kelas));
    baru.slice(0, 2).forEach(x => { if (!out.some(o => o.id === x.t.id)) out.push({ id: x.t.id, jenis: 'baru', alasan: `Materi kelas ${x.t.kelas} yang belum kamu pelajari.` }); });
    return out;
  }
  /* Pilih soal latihan; mode adaptif mengutamakan level yang sesuai */
  function pick(list, count, adaptive) {
    let a = MM.shuffle(list);
    if (adaptive) {
      const lv = {}; a.forEach(q => lv[q.t] = lv[q.t] || targetLevel(q.t));
      const seen = {}; S().answers.forEach(x => seen[x.id] = x.ok);
      const score = q => Math.abs(q.l - lv[q.t]) * 2 + (seen[q.id] === true ? 1 : 0);
      a.sort((x, y) => score(x) - score(y));
    }
    return a.slice(0, count);
  }
  const MISSIONS = [
    { id: 'jawab10', nama: 'Jawab 10 soal', target: 10, val: d => d.q, xp: 30 },
    { id: 'benar7', nama: 'Jawab benar 7 soal', target: 7, val: d => d.ok, xp: 30 },
    { id: 'materi1', nama: 'Selesaikan 1 materi baru', target: 1, val: d => d.m, xp: 20 }
  ];
  const ACH = [
    ['first', '👣', 'First Step', 'Menyelesaikan latihan pertama', s => [s.sessions.length, 1]],
    ['explorer', '🧭', 'Math Explorer', 'Mempelajari 10 materi', s => [Object.keys(s.studied).length, 10]],
    ['accuracy', '🎯', 'Accuracy Master', 'Akurasi 90% dengan minimal 20 jawaban', s => { const t = stats(); return t.answered >= 20 ? [t.akurasi, 90] : [Math.min(t.answered, 19), 90]; }],
    ['streak7', '🔥', 'Consistent Learner', 'Belajar 7 hari berturut-turut', s => [streak(), 7]],
    ['solver', '💯', 'Problem Solver', 'Menjawab 100 soal', s => [s.answers.length, 100]],
    ['exam', '📝', 'Berani Ujian', 'Menyelesaikan 1 simulasi', s => [s.exams.length, 1]],
    ['perfect', '🏆', 'Nilai Sempurna', 'Nilai 100 pada sesi minimal 10 soal', s => [s.sessions.concat(s.exams).some(x => x.total >= 10 && x.benar === x.total) ? 1 : 0, 1]],
    ['domain', '🌏', 'Serba Bisa', 'Menjawab soal dari 4 domain', s => [new Set(s.answers.map(a => MM.topic(a.t).d)).size, 4]],
    ['master', '🎓', 'Tuntas Materi', 'Mempelajari semua materi', s => [Object.keys(s.studied).length, MM.TOPICS.length]]
  ].map(a => ({ id: a[0], ikon: a[1], nama: a[2], desc: a[3], prog: a[4] }));

  function level(xp) { let l = 1; while (xp >= 50 * l * (l + 1)) l++; const base = 50 * l * (l - 1), next = 50 * l * (l + 1); return { l, have: xp - base, need: next - base }; }
  /* Panggil setelah tiap aktivitas: klaim misi, beri lencana, simpan */
  function sync() {
    const s = S(), k = MM.dayKey(), d = s.days[k] || { q: 0, ok: 0, m: 0 };
    const c = s.claimed[k] || [];
    MISSIONS.forEach(m => { if (m.val(d) >= m.target && !c.includes(m.id)) { c.push(m.id); s.xp += m.xp; MM.toast(`Misi selesai: ${m.nama} (+${m.xp} XP)`); } });
    if (c.length) s.claimed[k] = c;
    ACH.forEach(a => { const [v, t] = a.prog(s); if (!s.ach[a.id] && v >= t) { s.ach[a.id] = Date.now(); MM.toast(`${a.ikon} Lencana baru: ${a.nama}`); } });
    MM.store.save();
  }
  function weekly() {
    const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    let q = 0; for (let i = 0; i < 7; i++) { const x = S().days[MM.dayKey(d)]; if (x) q += x.q; d.setDate(d.getDate() + 1); }
    return q;
  }
  return { grade, answered, record, study, streak, stats, topicStat, targetLevel, recommendations, pick, MISSIONS, ACH, level, sync, weekly, pct };
})();
