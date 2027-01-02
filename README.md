# MathMaster

Belajar matematika SMP/MTs kelas 7–9 untuk persiapan TKA. HTML, CSS, dan JavaScript murni, tanpa proses build. Buka `index.html` di browser.

## Susunan folder

| Folder / berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman dan daftar berkas yang dimuat |
| `css/` | Tampilan, dipisah per bagian (`01-tema.css` berisi warna) |
| `js/materi/` | Penjelasan, rumus, dan contoh per domain |
| `js/soal/` | Bank soal per domain |
| `js/data/rumus.js` | Perpustakaan rumus |
| `js/inti/` | Data dasar, utilitas, penyimpanan, ID soal, penilaian |
| `js/ui/` | Kartu soal dan gambar/diagram |
| `js/halaman/` | Satu berkas per halaman atau kelompok halaman |
| `js/main.js` | Menu, router, dan awal aplikasi |
| `alat/cek-soal.js` | Pemeriksa bank soal |

## Mau mengubah apa?

| Keperluan | Berkas |
|---|---|
| Warna | `css/01-tema.css` |
| Tampilan di HP | `css/08-responsif.css` |
| Tambah atau perbaiki soal | `js/soal/<domain>.js` |
| Ubah materi | `js/materi/<domain>.js` |
| Paket simulasi (jumlah soal, waktu) | bagian atas `js/halaman/ujian.js` |
| Menu | bagian atas `js/main.js` |

## Menambah soal

Tulis di berkas domain, di dalam blok sebelum baris `})();`.

```js
// Pilihan ganda: pilihan PERTAMA adalah kunci (diacak saat tampil)
PG('bulat', 1, 'K', 'Hasil 2 + 3 adalah …', ['5','4','6','7'], 'Pembahasan.', 'Rumus');
// Isian angka
NUM('bulat', 1, 'K', 'Hasil 4 × 3 adalah …', 12, 'Pembahasan.', 'Rumus');
// Pilih semua yang benar: daftar benar, lalu daftar salah
MC('bulat', 2, 'R', 'Pilih SEMUA yang genap.', ['2','4'], ['3'], 'Pembahasan.', 'Rumus');
// Benar / Salah
BS('bulat', 2, 'R', 'Tentukan benar atau salah.', [['1 + 1 = 2', true], ['2 × 2 = 5', false]], 'Pembahasan.', 'Rumus');
```

Urutan isian awal: id materi, tingkat (1 mudah, 2 sedang, 3 sulit), kognitif (`K` pemahaman, `A` aplikasi, `R` penalaran).

> **ID soal** dibuat dari isi soal (`js/inti/id-hash.js`), jadi soal boleh disisipkan, dipindah, atau dihapus di mana saja. Tetapi mengubah materi, jenis, teks, pilihan, kunci, atau gambar akan memberi soal itu ID baru, sehingga favorit dan riwayat pengguna untuk soal tersebut hilang. Pembahasan, rumus, tingkat, dan kognitif aman diubah. Jangan ubah tabel `LAMA` di berkas itu.

Periksa hasilnya (butuh Node.js): `node alat/cek-soal.js`

## Menambah berkas baru

Daftarkan di `index.html`. Urutan `<script>` penting: `inti/dasar.js` paling atas, `inti/id-hash.js` setelah semua `soal/` dan `inti/penyimpanan.js`, `main.js` paling bawah.

## Upload ke GitHub

Unggah **isi** folder ini (bukan zip-nya) ke tempat `index.html` lama berada.

Dengan git (komputer atau Termux), di dalam folder hasil `git clone` repositorimu, setelah isi folder ini disalin ke sana:

```sh
git add -A
git commit -m "Pisahkan MathMaster menjadi beberapa berkas"
git push
```

Data belajar pengguna disimpan di browser per alamat website, jadi tetap ada selama alamatnya tidak berubah.


## Update
Tampilan

- Mode terang: putih, biru kobalt, dan emas
- Mode gelap: navy, ungu, dan emas
- Beranda baru dengan kartu sapaan dan pintasan Latihan 10 soal, Simulasi TKA, dan Rumus
- Ikon garis menggantikan emoji di menu

Latihan dan simulasi

- Halaman tidak lagi melompat ke atas setelah memeriksa jawaban
- Tombol utama menempel di bawah layar
- Simulasi punya tombol ke daftar nomor soal dan tombol "Kumpulkan" di soal terakhir
- Jawaban diberi label "✓ Benar" atau "✗ Pilihanmu"
- Pembahasan dipisah menjadi jawaban benar, penjelasan, dan rumus
- Hasil latihan menampilkan pembahasan dan tombol ulangi soal yang salah
- Hasil simulasi bisa disaring ke soal yang salah dan kosong

Bank soal: dari 542 menjadi 1.442

- Domain 	Sebelum   ||	Sekarang
- Aljabar 	301 	  ||  301
- Geometri 	96 	    ||  396
- Bilangan 	85 	    ||  385
- Data & Peluang 60 ||	360
