# MathMaster
MathMaster adalah website latihan soal matematika serta pelatihan TKA 
# MathMaster — TKA SMP

Aplikasi belajar matematika untuk siswa SMP/MTs kelas 7–9. HTML, CSS, dan JavaScript murni; tanpa server, API, atau instalasi.

## Menjalankan
- **Termudah (termasuk HP):** buka `dist/MathMaster.html` dengan Chrome/Firefox.
- **Versi modular:** ekstrak ZIP, lalu buka `index.html`.
- **Lewat server lokal (opsional):** `python3 -m http.server 8000`, buka `http://localhost:8000`.

Progres tersimpan di LocalStorage browser. Progres `index.html`, berkas tunggal, dan server lokal bisa terpisah; pindahkan dengan Pengaturan → Ekspor/Impor JSON. Pratinjau berkas di aplikasi chat/pengelola berkas mungkin tidak menyimpan data, jadi buka di browser.

## Struktur
```
index.html            kerangka halaman
css/style.css         tema terang/gelap, tata letak desktop & mobile
js/data/topics.js     domain + pendaftar soal (PG, NUM, MC, BS)
js/data/materi-*.js   27 materi (konsep, rumus, contoh, ringkasan)
js/data/soal-*.js     162 soal
js/data/rumus.js      32 rumus
js/core/util.js       utilitas, baca angka, modal, notifikasi
js/core/storage.js    LocalStorage, validasi impor, reset
js/core/engine.js     penilaian, statistik, adaptif, XP, misi, lencana
js/core/ui.js         kartu soal, diagram & gambar geometri
js/pages/*.js         dashboard, materi, latihan, ujian, kalkulator, rumus/catatan, profil dkk.
js/app.js             router dan inisialisasi
tests/                validate.js (data) dan e2e.py (browser)
build.py              membuat dist/MathMaster.html
```

## Menambah soal
Di salah satu `soal-*.js` (opsi pertama = kunci; urutan diacak otomatis):
```js
MM.PG('persen', 1, 'K', '10% dari 50 adalah …', ['5','10','15','50'], '10/100 × 50 = 5', 'p% × N', {chk:'0.1*50'});
```
Argumen: id materi, tingkat 1–3, kognitif K/A/R, pertanyaan, jawaban, pembahasan, rumus. `chk` dipakai untuk menghitung ulang kunci. Opsi tambahan: `story:1`, `fig:{...}`. Tambahkan soal di **akhir** daftar materinya agar id soal lama tidak bergeser. Lalu jalankan `node tests/validate.js`.

## Aturan penilaian
- Nilai = benar ÷ jumlah soal × 100 (latihan: dari soal yang dijawab). **Bukan skala resmi TKA.**
- Soal kompleks benar hanya jika semua bagian tepat.
- Accuracy Master: akurasi ≥ 90% dengan minimal 20 jawaban.
- Adaptif: 8 jawaban terakhir per materi menentukan tingkat; akurasi < 65% masuk rekomendasi perbaikan, ≥ 80% (min. 5) diberi tantangan.

## Hasil pengujian
`node tests/validate.js` lulus (27 materi, 162 soal, 92 kunci dihitung ulang otomatis).
`python3 tests/e2e.py` — 68/68 lulus di Chromium: navigasi, profil, pencarian/filter, materi, penilaian semua soal, latihan, favorit, adaptif, simulasi (acak, timer, tandai, konfirmasi, kumpul otomatis, tahan muat ulang), kalkulator, rumus & catatan, ekspor/reset/impor, tema, lencana, tampilan 360px, tanpa error JavaScript.

Belum diuji: Firefox, Safari, dan perangkat fisik.

## Sumber & batasan
Materi mengacu pada Kerangka Asesmen TKA (Perka BSKAP No. 047/H/AN/2025): https://pusmendik.kemendikdasmen.go.id/tka/kerangka/smp/
Seluruh soal buatan sendiri, bukan soal resmi atau bocoran TKA. Sebaiknya guru matematika meninjau soal sebelum dipakai luas.
