/* Penyimpanan LocalStorage + validasi impor */
MM.store = (function () {
  const KEY = 'mathmaster_v1';
  const blank = () => ({ v: 2, profile: { nama: '', kelas: 0, sekolah: '', onboard: false }, studied: {}, answers: [], sessions: [], exams: [], days: {}, favs: [], hard: [], bookmarks: [], notes: [], xp: 0, ach: {}, claimed: {}, solved: {}, lastTopic: '', exam: null, settings: { theme: 'system', weekly: 100, font: 'normal' } });
  const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
  const n = (x, d) => Number.isFinite(Number(x)) ? Number(x) : (d || 0);
  const str = (x, max) => String(x == null ? '' : x).slice(0, max || 200);
  const arr = x => Array.isArray(x) ? x.filter(v => v != null) : [];
  const dateMap = (o, f) => { const r = {}; if (isObj(o)) Object.keys(o).forEach(k => { if (k !== '__proto__') r[k] = f(o[k]); }); return r; };
  const summary = m => dateMap(m, v => ({ b: n(v && v.b), t: n(v && v.t) }));

  /* Membangun ulang state dari data mentah: tipe dipaksa, id tak dikenal dibuang */
  function sanitize(d) {
    const s = blank();
    if (!isObj(d)) return s;
    const p = isObj(d.profile) ? d.profile : {};
    const pNama = str(p.nama, 40).trim(), pKelas = [7, 8, 9].includes(n(p.kelas)) ? n(p.kelas) : 0;
    /* Kompatibel dengan data v1: profil dianggap lengkap bila sudah pernah diisi (bukan nama bawaan 'Pelajar'). */
    s.profile = { nama: pNama, kelas: pKelas, sekolah: str(p.sekolah, 60), onboard: p.onboard === true || (p.onboard == null && pNama !== '' && pNama !== 'Pelajar' && pKelas > 0) };
    const known = id => !!MM.question(id);
    Object.keys(isObj(d.studied) ? d.studied : {}).forEach(k => { if (MM.topic(k)) s.studied[k] = n(d.studied[k]); });
    s.answers = arr(d.answers).filter(a => known(a.id)).map(a => ({ id: a.id, t: MM.question(a.id).t, ok: !!a.ok, ts: n(a.ts), src: a.src === 'ujian' ? 'ujian' : 'latihan' }));
    s.sessions = arr(d.sessions).map(x => ({ ts: n(x.ts), label: str(x.label, 80), benar: n(x.benar), total: n(x.total), nilai: n(x.nilai) }));
    s.exams = arr(d.exams).map(x => ({ ts: n(x.ts), nama: str(x.nama, 80), kelas: [7, 8, 9].includes(n(x.kelas)) ? n(x.kelas) : 0, nilai: n(x.nilai), benar: n(x.benar), salah: n(x.salah), kosong: n(x.kosong), total: n(x.total), akurasi: n(x.akurasi), waktu: n(x.waktu), auto: !!x.auto, topik: summary(x.topik), review: arr(x.review).filter(r => known(r.id)).map(r => ({ id: r.id, ok: !!r.ok, val: r.val == null ? null : r.val })) }));
    s.days = dateMap(d.days, v => ({ q: n(v && v.q), ok: n(v && v.ok), m: n(v && v.m) }));
    ['favs', 'hard'].forEach(k => s[k] = [...new Set(arr(d[k]).filter(known))]);
    s.bookmarks = arr(d.bookmarks).filter(id => MM.FORMULAS.some(f => f.id === id));
    s.notes = arr(d.notes).map(x => ({ id: str(x.id, 30).replace(/[^\w-]/g, '') || 'n' + Math.random().toString(36).slice(2), judul: str(x.judul, 100), isi: str(x.isi, 20000), ts: n(x.ts) }));
    s.xp = Math.max(0, n(d.xp));
    s.ach = dateMap(d.ach, v => n(v));
    s.claimed = dateMap(d.claimed, v => arr(v).map(x => str(x, 20)));
    s.solved = dateMap(d.solved, () => 1);
    s.lastTopic = MM.topic(d.lastTopic) ? d.lastTopic : '';
    const e = d.exam;
    if (isObj(e) && arr(e.ids).length && e.ids.every(known) && isObj(e.perms) && e.ids.every(id => Array.isArray(e.perms[id]))) {
      s.exam = { nama: str(e.nama, 80), kelas: [7, 8, 9].includes(n(e.kelas)) ? n(e.kelas) : 0, ids: e.ids, perms: e.perms, ans: isObj(e.ans) ? e.ans : {}, flags: isObj(e.flags) ? e.flags : {}, i: Math.min(Math.max(0, n(e.i)), e.ids.length - 1), start: n(e.start), end: n(e.end) };
    }
    const g = isObj(d.settings) ? d.settings : {};
    s.settings = { theme: ['light', 'dark', 'system'].includes(g.theme) ? g.theme : 'system', weekly: Math.min(1000, Math.max(10, n(g.weekly, 100))), font: g.font === 'besar' ? 'besar' : 'normal' };
    return s;
  }

  let state = blank(), ok = true;
  const api = {
    get s() { return state; },
    get persistent() { return ok; },
    load() {
      try { const raw = localStorage.getItem(KEY); if (raw) state = sanitize(JSON.parse(raw)); }
      catch (e) { console.warn('Gagal memuat data', e); ok = false; }
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); ok = true; }
      catch (e) { if (ok) MM.toast('Penyimpanan browser tidak tersedia. Ekspor data agar tidak hilang.'); ok = false; }
    },
    exportJSON() { return JSON.stringify({ app: 'MathMaster', version: 2, exportedAt: new Date().toISOString(), data: state }, null, 2); },
    importJSON(text) {
      const o = JSON.parse(text);
      if (!isObj(o) || o.app !== 'MathMaster' || !isObj(o.data)) throw new Error('Bukan berkas progres MathMaster');
      state = sanitize(o.data); api.save();
    },
    reset() { state = blank(); api.save(); }
  };
  return api;
})();
