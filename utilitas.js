/* Utilitas umum */
MM.$ = (s, el) => (el || document).querySelector(s);
MM.$$ = (s, el) => Array.from((el || document).querySelectorAll(s));
MM.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
MM.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
MM.dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
MM.fmtDate = ts => new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
MM.fmtDur = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(d).padStart(2, '0'); };
MM.num = (n, d) => Number(n.toFixed(d == null ? 4 : d)).toLocaleString('id-ID', { maximumFractionDigits: d == null ? 4 : d });
/* Membaca angka gaya Indonesia: "0,75", "1.500", "3/4", "-2" */
MM.parseNum = str => {
  let s = String(str).trim().replace(/\s/g, '').replace(/[−–]/g, '-');
  if (!s) return NaN;
  const one = t => {
    if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
    t = t.replace(',', '.');
    return /^-?(\d+(\.\d*)?|\.\d+)$/.test(t) ? Number(t) : NaN;
  };
  const p = s.split('/');
  if (p.length === 2) { const a = one(p[0]), b = one(p[1]); return b ? a / b : NaN; }
  return p.length === 1 ? one(s) : NaN;
};
MM.topic = id => MM.TOPICS.find(t => t.id === id);
MM.question = id => MM.QUESTIONS.find(q => q.id === id);
MM.LEVELS = ['', 'Mudah', 'Sedang', 'Sulit'];
MM.COG = { K: 'Pemahaman', A: 'Aplikasi', R: 'Penalaran' };
MM.toast = msg => { const w = MM.$('#toasts'); if (!w) return; const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; w.appendChild(d); setTimeout(() => d.remove(), 3500); };
MM.modal = (title, body, buttons) => {
  const m = MM.$('#modal');
  m.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-label="${MM.esc(title)}"><h3>${MM.esc(title)}</h3><div>${body}</div><div class="row end"></div></div>`;
  (buttons || [{ t: 'Tutup' }]).forEach(b => {
    const el = document.createElement('button'); el.className = 'btn ' + (b.c || ''); el.textContent = b.t;
    el.onclick = () => { if (!b.fn || b.fn() !== false) MM.closeModal(); };
    MM.$('.row', m).appendChild(el);
  });
  m.hidden = false;
};
MM.closeModal = () => { MM.$('#modal').hidden = true; };
