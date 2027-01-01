// Pemeriksa bank soal. Jalankan dari folder utama: node alat/cek-soal.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const akar = path.join(__dirname, '..');
const ctx = vm.createContext({}); ctx.window = ctx;
const html = fs.readFileSync(path.join(akar, 'index.html'), 'utf8');
const berkas = [...html.matchAll(/<script src="(js\/(?:inti\/(?:dasar|utilitas)|materi\/|soal\/)[^"]*)"/g)].map(m => m[1]);
berkas.forEach(f => vm.runInContext(fs.readFileSync(path.join(akar, f), 'utf8'), ctx, { filename: f }));
const MM = ctx.MM, galat = [];
MM.QUESTIONS.forEach(q => {
  if (!MM.topic(q.t)) galat.push(`${q.id}: materi "${q.t}" tidak ada`);
  if (q.type === 'pg' && new Set(q.o).size !== q.o.length) galat.push(`${q.id}: ada pilihan jawaban kembar`);
  if (q.type === 'num' && !Number.isFinite(q.a)) galat.push(`${q.id}: kunci bukan angka`);
  if (q.chk) {
    const hitung = vm.runInContext(q.chk, ctx);
    const kunci = q.type === 'num' ? q.a : MM.parseNum(String(q.o[0]).replace(/^(Rp|x = )/, '').replace(/[^0-9.,\/\-−].*$/, ''));
    if (!(Math.abs(hitung - kunci) < 0.01)) galat.push(`${q.id}: chk = ${hitung}, kunci = ${kunci}`);
  }
});
console.log(`${MM.TOPICS.length} materi, ${MM.QUESTIONS.length} soal diperiksa.`);
if (galat.length) { console.log(galat.join('\n')); process.exit(1); }
console.log('Tidak ada masalah.');
