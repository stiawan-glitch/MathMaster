/* Data dasar: domain & pendaftar materi/soal */
window.MM = window.MM || {};
MM.DOMAINS = {
  bil: { nama: 'Bilangan', ikon: '🔢', warna: '#0047ab' },
  alj: { nama: 'Aljabar', ikon: '✖️', warna: '#7c3aed' },
  geo: { nama: 'Geometri & Pengukuran', ikon: '📐', warna: '#c99210' },
  dat: { nama: 'Data & Peluang', ikon: '📊', warna: '#059669' }
};
MM.TOPICS = [];
MM.QUESTIONS = [];
(function () {
  const count = {};
  MM.addTopic = t => MM.TOPICS.push(t);
  function add(type, t, l, k, q, extra, p, r, x) {
    count[t] = (count[t] || 0) + 1;
    MM.QUESTIONS.push(Object.assign({ id: t + '-' + count[t], type, t, l, k, q, p, r }, extra, x || {}));
  }
  /* Pilihan ganda: opsi PERTAMA adalah kunci; urutan diacak saat ditampilkan */
  MM.PG = (t, l, k, q, o, p, r, x) => add('pg', t, l, k, q, { o }, p, r, x);
  /* Isian numerik */
  MM.NUM = (t, l, k, q, a, p, r, x) => add('num', t, l, k, q, { a }, p, r, x);
  /* PG kompleks (pilih semua yang benar) */
  MM.MC = (t, l, k, q, benar, salah, p, r, x) => add('mcma', t, l, k, q, { benar, salah }, p, r, x);
  /* PG kompleks kategori (Benar/Salah tiap pernyataan) */
  MM.BS = (t, l, k, q, s, p, r, x) => add('kat', t, l, k, q, { s }, p, r, x);
})();
