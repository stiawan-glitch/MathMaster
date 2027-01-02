/* Komponen tampilan: diagram, gambar geometri, dan kartu soal */
MM.fig = function (f) {
  if (!f) return '';
  const svg = (b, h, label) => `<div class="figure"><svg viewBox="0 0 320 ${h || 190}" role="img" aria-label="${MM.esc(label || 'Ilustrasi soal')}">${b}</svg></div>`;
  const tx = (x, y, s, a) => `<text x="${x}" y="${y}" text-anchor="${a || 'middle'}">${s}</text>`;
  if (f.type === 'table') return `<div class="figure scroll"><table><tr>${f.head.map(h => `<th>${h}</th>`).join('')}</tr>${f.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (f.type === 'bar' || f.type === 'line') {
    const max = Math.ceil(Math.max(...f.values) / 10) * 10, w = 270 / f.values.length;
    const X = i => 36 + w * i + w / 2, Y = v => 160 - v / max * 130;
    let b = tx(160, 14, f.title);
    for (let v = 0; v <= max; v += 10) b += `<line class="gl" x1="36" x2="306" y1="${Y(v)}" y2="${Y(v)}"/>` + tx(30, Y(v) + 4, v, 'end');
    if (f.type === 'line') b += `<polyline class="stroke" points="${f.values.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>`;
    f.values.forEach((v, i) => {
      b += f.type === 'bar' ? `<rect class="fill" x="${X(i) - w * .3}" y="${Y(v)}" width="${w * .6}" height="${160 - Y(v)}"/>` : `<circle class="dot" cx="${X(i)}" cy="${Y(v)}" r="4"/>`;
      b += tx(X(i), Y(v) - 6, v) + tx(X(i), 176, f.labels[i]);
    });
    return svg(b, 190, f.title);
  }
  if (f.type === 'pie') {
    const C = ['#0047ab', '#e0ab21', '#7c3aed', '#5b8def', '#0e7490'], tot = f.values.reduce((a, b) => a + b, 0);
    let a0 = -Math.PI / 2, b = tx(160, 14, f.title);
    f.values.forEach((v, i) => {
      const a1 = a0 + v / tot * 2 * Math.PI, P = a => (90 + 75 * Math.cos(a)) + ',' + (105 + 75 * Math.sin(a));
      b += `<path fill="${C[i]}" d="M90,105 L${P(a0)} A75,75 0 ${v / tot > .5 ? 1 : 0} 1 ${P(a1)} Z"/>`;
      b += `<rect x="190" y="${55 + i * 26}" width="12" height="12" fill="${C[i]}"/>` + tx(208, 66 + i * 26, `${f.labels[i]} ${v}%`, 'start');
      a0 = a1;
    });
    return svg(b, 190, f.title);
  }
  const P = pts => `<polygon class="shape" points="${pts}"/>`;
  if (f.type === 'rect') return svg(`<rect class="shape" x="70" y="30" width="180" height="110"/>` + tx(160, 160, f.w) + tx(258, 90, f.h, 'start'), 175);
  if (f.type === 'triangle') {
    if (f.labels) return svg(P('40,150 280,150 120,30') + tx(70, 142, f.labels[0]) + tx(242, 142, f.labels[1]) + tx(123, 55, f.labels[2]), 175);
    return svg(P('50,145 270,145 190,30') + `<line class="dash" x1="190" y1="30" x2="190" y2="145"/>` + tx(160, 165, 'alas = ' + f.base) + tx(184, 100, 't = ' + f.height, 'end'), 175);
  }
  if (f.type === 'trapez') return svg(P('100,35 220,35 275,140 45,140') + `<line class="dash" x1="100" y1="35" x2="100" y2="140"/>` + tx(160, 26, f.a) + tx(160, 160, f.b) + tx(106, 92, 't = ' + f.t, 'start'), 175);
  if (f.type === 'rightTri') return svg(P('80,30 80,145 260,145') + `<path class="stroke" d="M80,130 h15 v15"/>` + tx(70, 92, f.a, 'end') + tx(170, 165, f.b) + tx(182, 80, f.c, 'start'), 175);
  if (f.type === 'circleSquare') return svg(`<rect class="shape" x="90" y="15" width="140" height="140"/><circle class="stroke" cx="160" cy="85" r="70"/>` + tx(160, 172, f.s), 180);
  return '';
};

/* Kartu soal. perm = urutan tampilan opsi (indeks asli). */
MM.permFor = q => q.type === 'pg' ? MM.shuffle(q.o.map((_, i) => i)) : q.type === 'mcma' ? MM.shuffle(q.benar.concat(q.salah).map((_, i) => i)) : [];
MM.options = q => q.type === 'pg' ? q.o : q.benar.concat(q.salah);
MM.mountQ = function (box, q, perm, value, locked, onChange) {
  let val = Array.isArray(value) ? value.slice() : value;
  const draw = () => {
    let h = `<p class="qtext">${q.q}</p>${MM.fig(q.fig)}`;
    if (q.type === 'pg' || q.type === 'mcma') {
      if (q.type === 'mcma') h += '<p class="muted">Pilih semua jawaban yang benar.</p>';
      const O = MM.options(q), key = i => q.type === 'pg' ? i === 0 : i < q.benar.length;
      h += '<div class="opts">' + perm.map((i, k) => {
        const sel = q.type === 'pg' ? val === i : (val || []).includes(i);
        const cls = locked ? (key(i) ? 'right' : sel ? 'wrong' : '') : sel ? 'sel' : '';
        return `<button type="button" class="opt ${cls}" data-i="${i}" aria-pressed="${sel}" ${locked ? 'disabled' : ''}><b>${'ABCDEF'[k]}</b><span>${O[i]}</span>${locked && (key(i) || sel) ? `<em class="mark">${key(i) ? '✓ Benar' : '✗ Pilihanmu'}</em>` : ''}</button>`;
      }).join('') + '</div>';
    } else if (q.type === 'num') {
      h += `<label class="lbl">Jawabanmu (angka)<input class="input numin" inputmode="text" autocomplete="off" value="${MM.esc(val || '')}" ${locked ? 'disabled' : ''} placeholder="mis. 12 atau 3/4 atau 0,5"></label>`;
    } else {
      h += '<div class="kat">' + q.s.map((s, i) => `<div class="katrow ${locked ? ((val || [])[i] === s[1] ? 'right' : 'wrong') : ''}"><span>${s[0]}</span><div>${[true, false].map(b => `<button type="button" class="chip ${(val || [])[i] === b ? 'on' : ''}" data-s="${i}" data-b="${b}" aria-pressed="${(val || [])[i] === b}" ${locked ? 'disabled' : ''}>${b ? 'Benar' : 'Salah'}</button>`).join('')}</div></div>`).join('') + '</div>';
    }
    /* simpan fokus keyboard, karena isi kotak dibuat ulang */
    const a = document.activeElement, key = a && box.contains(a) ? ['data-i', 'data-s', 'data-b'].filter(n => a.hasAttribute(n)).map(n => `[${n}="${a.getAttribute(n)}"]`).join('') : '';
    box.innerHTML = h;
    if (key) { const t = box.querySelector(key); if (t) t.focus({ preventScroll: true }); }
    if (locked) return;
    MM.$$('.opt', box).forEach(el => el.onclick = () => {
      const i = Number(el.dataset.i);
      if (q.type === 'pg') val = i; else { val = val || []; val = val.includes(i) ? val.filter(x => x !== i) : val.concat(i); }
      draw(); onChange(val);
    });
    MM.$$('[data-s]', box).forEach(el => el.onclick = () => { val = val || []; val[Number(el.dataset.s)] = el.dataset.b === 'true'; draw(); onChange(val); });
    const inp = MM.$('.numin', box); if (inp) inp.oninput = () => { val = inp.value; onChange(val); };
  };
  draw();
  return { lock() { locked = true; draw(); }, get: () => val };
};
MM.keyText = (q, perm) => {
  if (q.type === 'num') return MM.num(q.a);
  if (q.type === 'kat') return q.s.map((s, i) => `${i + 1}) ${s[1] ? 'Benar' : 'Salah'}`).join(', ');
  const O = MM.options(q);
  return perm.map((i, k) => (q.type === 'pg' ? i === 0 : i < q.benar.length) ? `${'ABCDEF'[k]}. ${O[i]}` : null).filter(Boolean).join('; ');
};
MM.explain = (q, perm, ok) => `<div class="explain ${ok ? 'good' : 'bad'}" role="status"><h4>${ok ? '✅ Jawabanmu benar' : '❌ Belum tepat'}</h4>
<div class="exp-sec"><span class="exp-lbl">Jawaban benar</span><b>${MM.keyText(q, perm)}</b></div>
<div class="exp-sec"><span class="exp-lbl">Pembahasan</span><p>${q.p}</p></div>
<div class="exp-sec"><span class="exp-lbl">Rumus / konsep</span><div class="formula">${q.r}</div></div></div>`;
/* Satu butir pembahasan yang bisa dibuka-tutup (dipakai hasil latihan dan hasil ujian) */
MM.reviewItem = (q, val, ok, n, perm) => {
  const O = q.type === 'pg' || q.type === 'mcma' ? MM.options(q) : null;
  const order = perm && perm.length ? perm : O ? O.map((_, k) => k) : [];
  return `<details class="rev ${ok ? 'is-ok' : 'is-no'}"><summary>${val == null ? '⬜' : ok ? '✅' : '❌'} Soal ${n} · ${MM.topic(q.t).nama}</summary><p>${q.q}</p>${MM.fig(q.fig)}${q.type === 'kat' ? '<ol>' + q.s.map(s => `<li>${s[0]}</li>`).join('') + '</ol>' : ''}${O ? '<ol type="A">' + order.map(i => `<li>${O[i]}</li>`).join('') + '</ol>' : ''}<p><b>Jawabanmu:</b> ${MM.esc(MM.valText(q, val))}</p>${MM.explain(q, order, ok)}</details>`;
};
