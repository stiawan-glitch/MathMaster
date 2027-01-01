/* Kalkulator dengan langkah penyelesaian (tanpa eval) */
MM.calc = (function () {
  const fmt = n => { const r = Number(n.toPrecision(12)); return String(r).replace('.', ','); };
  function parse(src) {
    const s = src.replace(/\s/g, '').replace(/×|x/g, '*').replace(/÷|:/g, '/').replace(/−/g, '-').replace(/,/g, '.');
    const tk = s.match(/\d+(\.\d+)?|\.\d+|sqrt|[-+*/^()%√]/g) || [];
    if (tk.join('') !== s || !tk.length) throw new Error('Ada karakter yang tidak dikenal.');
    let i = 0;
    const bin = (op, a, b) => ({ op, a, b });
    const expr = () => { let a = term(); while (tk[i] === '+' || tk[i] === '-') { const o = tk[i++]; a = bin(o, a, term()); } return a; };
    const term = () => { let a = unary(); while (tk[i] === '*' || tk[i] === '/') { const o = tk[i++]; a = bin(o, a, unary()); } return a; };
    const unary = () => { if (tk[i] === '-') { i++; return { op: 'neg', a: unary() }; } if (tk[i] === '+') { i++; return unary(); } return power(); };
    const power = () => { const a = post(); if (tk[i] === '^') { i++; return bin('^', a, unary()); } return a; };
    const post = () => { let a = atom(); while (tk[i] === '%') { i++; a = { op: '%', a }; } return a; };
    const atom = () => {
      const t = tk[i++];
      if (t === '(') { const e = expr(); if (tk[i++] !== ')') throw new Error('Tanda kurung belum ditutup.'); return e; }
      if (t === '√' || t === 'sqrt') return { op: '√', a: atom() };
      if (/^[\d.]/.test(t || '')) return { v: Number(t) };
      throw new Error('Susunan hitungan tidak lengkap.');
    };
    const tree = expr();
    if (i !== tk.length) throw new Error('Susunan hitungan tidak valid.');
    return tree;
  }
  const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4, '%': 5, '√': 5 };
  function show(n, p) {
    if ('v' in n) return n.v < 0 && p > 1 ? `(${fmt(n.v)})` : fmt(n.v);
    const me = PREC[n.op]; let s;
    if (n.op === 'neg') s = '−' + show(n.a, me);
    else if (n.op === '√') s = '√' + ('v' in n.a ? show(n.a, me) : `(${show(n.a, 0)})`);
    else if (n.op === '%') s = show(n.a, me) + '%';
    else s = show(n.a, me) + ({ '+': ' + ', '-': ' − ', '*': ' × ', '/': ' ÷ ', '^': '^' })[n.op] + show(n.b, me + (n.op === '^' ? 0 : 1));
    return me < p ? `(${s})` : s;
  }
  function step(n) {
    if ('v' in n) return null;
    for (const k of ['a', 'b']) if (n[k] && !('v' in n[k])) return step(n[k]);
    const a = n.a.v, b = n.b && n.b.v; let r, why;
    switch (n.op) {
      case '+': r = a + b; why = 'penjumlahan'; break;
      case '-': r = a - b; why = 'pengurangan'; break;
      case '*': r = a * b; why = 'perkalian'; break;
      case '/': if (b === 0) throw new Error('Pembagian dengan nol tidak terdefinisi.'); r = a / b; why = 'pembagian'; break;
      case '^': r = Math.pow(a, b); why = 'pangkat'; break;
      case '%': r = a / 100; why = 'persen berarti dibagi 100'; break;
      case '√': if (a < 0) throw new Error('Akar bilangan negatif bukan bilangan real.'); r = Math.sqrt(a); why = 'akar kuadrat'; break;
      case 'neg': r = -a; why = 'tanda negatif'; break;
    }
    if (!Number.isFinite(r)) throw new Error('Hasil terlalu besar atau tidak terdefinisi.');
    delete n.op; delete n.a; delete n.b; n.v = r;
    return why;
  }
  function evaluate(src) {
    const t = parse(src), steps = [show(t, 0)]; let why;
    while ((why = step(t))) steps.push(`= ${show(t, 0)}  (${why})`);
    return { value: t.v, steps };
  }
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  function fraction(a, b, op, c, d) {
    if (![a, b, c, d].every(Number.isInteger)) throw new Error('Isi pembilang dan penyebut dengan bilangan bulat.');
    if (!b || !d || (op === '÷' && !c)) throw new Error('Penyebut atau pembagi tidak boleh nol.');
    const steps = []; let n, m;
    if (op === '+' || op === '−') {
      const l = Math.abs(b * d) / gcd(b, d), x = a * (l / b), y = c * (l / d);
      n = op === '+' ? x + y : x - y; m = l;
      steps.push(`KPK penyebut ${b} dan ${d} = ${l}`, `${a}/${b} = ${x}/${l} dan ${c}/${d} = ${y}/${l}`, `${x}/${l} ${op} ${y}/${l} = ${n}/${l}`);
    } else if (op === '×') { n = a * c; m = b * d; steps.push(`Kalikan pembilang: ${a} × ${c} = ${n}`, `Kalikan penyebut: ${b} × ${d} = ${m}`); }
    else { n = a * d; m = b * c; steps.push(`Balik pecahan pembagi: ${a}/${b} × ${d}/${c}`, `= ${n}/${m}`); }
    if (m < 0) { n = -n; m = -m; }
    const g = gcd(n, m) || 1, p = n / g, q = m / g;
    steps.push(`Sederhanakan dengan FPB ${g}: ${p}/${q}`);
    let res = q === 1 ? String(p) : `${p}/${q}`;
    if (Math.abs(p) > q && q !== 1) res += ` = ${p < 0 ? '−' : ''}${Math.floor(Math.abs(p) / q)} ${Math.abs(p) % q}/${q}`;
    steps.push(`Desimal: ${fmt(p / q)}`);
    return { p, q, res, steps };
  }
  function root(n) {
    if (n < 0) throw new Error('Bilangan di bawah akar tidak boleh negatif.');
    const r = Math.sqrt(n), steps = [];
    if (Number.isInteger(r)) steps.push(`${r} × ${r} = ${n}, jadi √${n} = ${r}`);
    else if (Number.isInteger(n) && n < 1e12) {
      let k = Math.floor(r); while (k > 1 && n % (k * k)) k--;
      if (k > 1) steps.push(`${n} = ${k * k} × ${n / (k * k)}`, `√${n} = √${k * k} × √${n / (k * k)} = ${k}√${n / (k * k)}`);
      steps.push(`Nilai desimal ≈ ${fmt(Number(r.toFixed(4)))}`);
    } else steps.push(`√${fmt(n)} ≈ ${fmt(Number(r.toFixed(4)))}`);
    return { value: r, steps };
  }
  /* bangun: [nama, label input, hitung(nilai) => langkah] */
  const f = x => fmt(Number(x.toFixed(4))), PI = Math.PI;
  const flat = {
    'Persegi': [['sisi'], ([s]) => [`L = s² = ${f(s)}² = ${f(s * s)}`, `K = 4s = ${f(4 * s)}`]],
    'Persegi panjang': [['panjang', 'lebar'], ([p, l]) => [`L = p × l = ${f(p)} × ${f(l)} = ${f(p * l)}`, `K = 2(p + l) = ${f(2 * (p + l))}`]],
    'Segitiga': [['alas', 'tinggi', 'sisi 2', 'sisi 3'], ([a, t, b, c]) => { if (a + b <= c || a + c <= b || b + c <= a) throw new Error('Ketiga sisi tidak dapat membentuk segitiga.'); if (t > Math.min(b, c) + 1e-9) throw new Error('Tinggi tidak boleh melebihi sisi miring (sisi 2 atau 3).'); return [`L = ½ × a × t = ½ × ${f(a)} × ${f(t)} = ${f(a * t / 2)}`, `K = ${f(a)} + ${f(b)} + ${f(c)} = ${f(a + b + c)}`]; }],
    'Lingkaran': [['jari-jari'], ([r]) => [`L = πr² = π × ${f(r)}² ≈ ${f(PI * r * r)}`, `K = 2πr ≈ ${f(2 * PI * r)}`]],
    'Trapesium': [['sisi sejajar a', 'sisi sejajar b', 'tinggi', 'kaki c', 'kaki d'], ([a, b, t, c, d]) => { if (t > Math.min(c, d) + 1e-9) throw new Error('Tinggi tidak boleh melebihi panjang kaki.'); return [`L = ½(a + b)t = ½ × ${f(a + b)} × ${f(t)} = ${f((a + b) * t / 2)}`, `K = a + b + c + d = ${f(a + b + c + d)}`]; }],
    'Jajar genjang': [['alas', 'tinggi', 'sisi miring'], ([a, t, m]) => { if (t > m + 1e-9) throw new Error('Tinggi tidak boleh melebihi sisi miring.'); return [`L = a × t = ${f(a * t)}`, `K = 2(a + m) = ${f(2 * (a + m))}`]; }],
    'Belah ketupat': [['diagonal 1', 'diagonal 2'], ([p, q]) => { const s = Math.hypot(p / 2, q / 2); return [`L = ½ × d₁ × d₂ = ${f(p * q / 2)}`, `Sisi = √((d₁/2)² + (d₂/2)²) = ${f(s)}`, `K = 4 × sisi = ${f(4 * s)}`]; }],
    'Layang-layang': [['diagonal 1', 'diagonal 2', 'sisi pendek', 'sisi panjang'], ([p, q, a, b]) => [`L = ½ × d₁ × d₂ = ${f(p * q / 2)}`, `K = 2(a + b) = ${f(2 * (a + b))}`]]
  };
  const solid = {
    'Kubus': [['sisi'], ([s]) => [`V = s³ = ${f(s ** 3)}`, `LP = 6s² = ${f(6 * s * s)}`]],
    'Balok': [['panjang', 'lebar', 'tinggi'], ([p, l, t]) => [`V = p × l × t = ${f(p * l * t)}`, `LP = 2(pl + pt + lt) = ${f(2 * (p * l + p * t + l * t))}`]],
    'Prisma segitiga siku-siku': [['sisi siku a', 'sisi siku b', 'tinggi prisma'], ([a, b, t]) => { const c = Math.hypot(a, b); return [`Luas alas = ½ab = ${f(a * b / 2)}`, `V = La × t = ${f(a * b / 2 * t)}`, `Sisi miring = ${f(c)}`, `LP = 2La + (a+b+c)t = ${f(a * b + (a + b + c) * t)}`]; }],
    'Limas persegi': [['sisi alas', 'tinggi limas'], ([s, t]) => { const ts = Math.hypot(s / 2, t); return [`V = ⅓ × s² × t = ${f(s * s * t / 3)}`, `Tinggi sisi tegak = ${f(ts)}`, `LP = s² + 2 × s × ts = ${f(s * s + 2 * s * ts)}`]; }],
    'Tabung': [['jari-jari', 'tinggi'], ([r, t]) => [`V = πr²t ≈ ${f(PI * r * r * t)}`, `LP = 2πr(r + t) ≈ ${f(2 * PI * r * (r + t))}`]],
    'Kerucut': [['jari-jari', 'tinggi'], ([r, t]) => { const s = Math.hypot(r, t); return [`V = ⅓πr²t ≈ ${f(PI * r * r * t / 3)}`, `s = √(r² + t²) = ${f(s)}`, `LP = πr(r + s) ≈ ${f(PI * r * (r + s))}`]; }],
    'Bola': [['jari-jari'], ([r]) => [`V = 4/3 πr³ ≈ ${f(4 / 3 * PI * r ** 3)}`, `LP = 4πr² ≈ ${f(4 * PI * r * r)}`]]
  };
  function pyth(a, b, c) {
    const have = [a, b, c].map(x => x !== null);
    if (have.filter(Boolean).length !== 2) throw new Error('Isi tepat dua sisi, kosongkan sisi yang dicari.');
    if ([a, b, c].some(x => x !== null && !(x > 0))) throw new Error('Panjang sisi harus angka positif.');
    if (c === null) { const v = Math.hypot(a, b); return { value: v, steps: [`c² = a² + b² = ${f(a * a)} + ${f(b * b)} = ${f(a * a + b * b)}`, `c = √${f(a * a + b * b)} = ${f(v)}`] }; }
    const k = a === null ? b : a, name = a === null ? 'a' : 'b';
    if (c <= k) throw new Error('Hipotenusa (c) harus lebih panjang dari sisi siku.');
    const v = Math.sqrt(c * c - k * k);
    return { value: v, steps: [`${name}² = c² − ${name === 'a' ? 'b' : 'a'}² = ${f(c * c)} − ${f(k * k)} = ${f(c * c - k * k)}`, `${name} = √${f(c * c - k * k)} = ${f(v)}`] };
  }
  return { evaluate, fraction, root, pyth, flat, solid, fmt };
})();
MM.calcTab = 'dasar';
MM.pages.kalkulator = function (el) {
  const tabs = { dasar: 'Dasar', pecahan: 'Pecahan', persen: 'Persen', akar: 'Pangkat & akar', datar: 'Luas & keliling', ruang: 'Volume', pyth: 'Pythagoras' };
  const T = MM.calcTab, C = MM.calc;
  const inp = (id, label) => `<label class="lbl">${label}<input class="input" id="${id}" inputmode="decimal" autocomplete="off"></label>`;
  let body = '';
  if (T === 'dasar') body = `<input class="input big" id="expr" autocomplete="off" aria-label="Hitungan" placeholder="contoh: (8+4)×3−√16"><div class="keys">${['7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '−', '^', '0', ',', '%', '+', '√'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="C">C</button><button type="button" data-k="⌫">⌫</button></div>`;
  if (T === 'pecahan') body = `<div class="filters">${inp('fa', 'Pembilang 1')}${inp('fb', 'Penyebut 1')}<label class="lbl">Operasi<select class="input" id="fop"><option>+</option><option>−</option><option>×</option><option>÷</option></select></label>${inp('fc', 'Pembilang 2')}${inp('fd', 'Penyebut 2')}</div>`;
  if (T === 'persen') body = `<label class="lbl">Jenis<select class="input" id="pm"><option value="0">Berapa P% dari N?</option><option value="1">A adalah berapa persen dari B?</option><option value="2">Persentase perubahan dari A ke B</option><option value="3">Harga setelah diskon P%</option></select></label><div class="filters">${inp('px', 'Angka pertama')}${inp('py', 'Angka kedua')}</div><p class="muted">Urutan isian mengikuti kalimat pilihan. Untuk diskon: harga, lalu persen.</p>`;
  if (T === 'akar') body = `<div class="filters">${inp('b', 'Basis')}${inp('e', 'Pangkat')}</div><p class="muted">Isi basis dan pangkat, atau hanya “Akar dari”.</p>${inp('r', 'Akar kuadrat dari')}`;
  if (T === 'datar' || T === 'ruang') { const set = T === 'datar' ? C.flat : C.solid; body = `<label class="lbl">Bangun<select class="input" id="shape">${Object.keys(set).map(k => `<option>${k}</option>`).join('')}</select></label><div class="filters" id="dims"></div>`; }
  if (T === 'pyth') body = `<p class="muted">Kosongkan sisi yang ingin dicari.</p><div class="filters">${inp('a', 'Sisi a')}${inp('bb', 'Sisi b')}${inp('c', 'Hipotenusa c')}</div>`;
  el.innerHTML = `<h1>Kalkulator Belajar</h1><div class="tabs" role="tablist">${Object.entries(tabs).map(([k, v]) => `<button role="tab" aria-selected="${k === T}" class="chip ${k === T ? 'on' : ''}" data-tab="${k}">${v}</button>`).join('')}</div>
  <form class="card" id="cform">${body}<button class="btn block" type="submit">Hitung</button><div id="cout" aria-live="polite"></div></form>`;
  MM.$$('[data-tab]', el).forEach(b => b.onclick = () => { MM.calcTab = b.dataset.tab; MM.render(); });
  const val = id => MM.parseNum(MM.$('#' + id).value);
  const need = (id, pos) => { const v = val(id); if (Number.isNaN(v) || (pos && !(v > 0))) throw new Error(pos ? 'Semua ukuran harus angka lebih dari 0.' : 'Lengkapi semua isian dengan angka.'); return v; };
  if (T === 'dasar') MM.$$('[data-k]', el).forEach(b => b.onclick = () => { const i = MM.$('#expr'), k = b.dataset.k; i.value = k === 'C' ? '' : k === '⌫' ? i.value.slice(0, -1) : i.value + k; });
  if (T === 'datar' || T === 'ruang') {
    const set = T === 'datar' ? C.flat : C.solid;
    const dims = () => MM.$('#dims').innerHTML = set[MM.$('#shape').value][0].map((l, i) => inp('d' + i, l)).join('');
    MM.$('#shape').onchange = () => { dims(); MM.$('#cout').innerHTML = ''; }; dims();
  }
  MM.$('#cform').onsubmit = ev => {
    ev.preventDefault(); const out = MM.$('#cout');
    try {
      let steps, res = '';
      if (T === 'dasar') { const r = C.evaluate(MM.$('#expr').value); steps = r.steps; res = C.fmt(r.value); }
      if (T === 'pecahan') { const r = C.fraction(need('fa'), need('fb'), MM.$('#fop').value, need('fc'), need('fd')); steps = r.steps; res = r.res; }
      if (T === 'persen') {
        const x = need('px'), y = need('py'), m = MM.$('#pm').value, f = n => C.fmt(Number(n.toFixed(4)));
        if ((m === '1' && !y) || (m === '2' && !x)) throw new Error('Pembagi tidak boleh nol.');
        if (m === '0') { res = f(x / 100 * y); steps = [`${f(x)}% = ${f(x)}/100`, `${f(x)}/100 × ${f(y)} = ${res}`]; }
        if (m === '1') { res = f(x / y * 100) + '%'; steps = [`${f(x)} ÷ ${f(y)} × 100% = ${res}`]; }
        if (m === '2') { res = f((y - x) / Math.abs(x) * 100) + '%'; steps = [`Selisih = ${f(y)} − ${f(x)} = ${f(y - x)}`, `${f(y - x)} ÷ ${f(Math.abs(x))} × 100% = ${res}`, y >= x ? 'Artinya naik.' : 'Artinya turun.']; }
        if (m === '3') { res = f(x - x * y / 100); steps = [`Diskon = ${f(y)}% × ${f(x)} = ${f(x * y / 100)}`, `Bayar = ${f(x)} − ${f(x * y / 100)} = ${res}`]; }
      }
      if (T === 'akar') {
        if (MM.$('#r').value.trim()) { const r = C.root(need('r')); steps = r.steps; res = C.fmt(Number(r.value.toFixed(6))); }
        else { const b = need('b'), e = need('e'), v = Math.pow(b, e); if (!Number.isFinite(v)) throw new Error('Hasil tidak terdefinisi.'); res = C.fmt(v); steps = Number.isInteger(e) && e > 0 && e <= 12 ? [`${C.fmt(b)}^${e} = ${Array(e).fill(C.fmt(b)).join(' × ')}`, `= ${res}`] : Number.isInteger(e) && e < 0 ? [`a⁻ⁿ = 1/aⁿ`, `${C.fmt(b)}^${e} = 1/${C.fmt(Math.pow(b, -e))} = ${res}`] : e === 0 ? ['Bilangan tak nol pangkat 0 = 1'] : [`${C.fmt(b)}^${C.fmt(e)} = ${res}`]; }
      }
      if (T === 'datar' || T === 'ruang') { const set = T === 'datar' ? C.flat : C.solid, cfg = set[MM.$('#shape').value]; steps = cfg[1](cfg[0].map((_, i) => need('d' + i, true))); }
      if (T === 'pyth') { const g = id => MM.$('#' + id).value.trim() ? need(id) : null; const r = C.pyth(g('a'), g('bb'), g('c')); steps = r.steps; res = C.fmt(Number(r.value.toFixed(4))); }
      out.innerHTML = `<div class="explain good">${res ? `<h4>Hasil: ${res}</h4>` : ''}<b>Langkah:</b><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></div>`;
    } catch (e) { out.innerHTML = `<div class="explain bad">${MM.esc(e.message)}</div>`; }
  };
};
