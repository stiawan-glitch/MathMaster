(function(){const T=MM.addTopic;
T({id:'bentuk',d:'alj',nama:'Bentuk Aljabar',kelas:7,level:1,
konsep:['Bentuk aljabar memuat variabel (huruf), koefisien (angka di depan variabel), dan konstanta. Pada 3x − 5: koefisien x adalah 3 dan konstantanya −5.','Suku sejenis memiliki variabel dan pangkat yang sama, sehingga dapat dijumlahkan.'],
rumus:['ax + bx = (a + b)x','Sifat distributif: a(b + c) = ab + ac'],
contoh:[{q:'Sederhanakan 5a − 2b + 3a + 7b.',langkah:['Kelompokkan: (5a + 3a) + (−2b + 7b).','= 8a + 5b.']}],
ringkasan:['Hanya suku sejenis yang bisa digabung.','Koefisien ikut bersama tandanya.']});
T({id:'operasi',d:'alj',nama:'Operasi Bentuk Aljabar',kelas:8,level:2,
konsep:['Perkalian bentuk aljabar memakai sifat distributif: setiap suku pertama dikalikan setiap suku kedua.','Pemfaktoran adalah kebalikan penjabaran, misalnya mengeluarkan faktor bersama atau memakai selisih dua kuadrat.'],
rumus:['(a + b)² = a² + 2ab + b²','(a − b)² = a² − 2ab + b²','a² − b² = (a + b)(a − b)','(x + p)(x + q) = x² + (p+q)x + pq'],
contoh:[{q:'Jabarkan (2x − 3)(x + 4).',langkah:['2x·x = 2x², 2x·4 = 8x.','−3·x = −3x, −3·4 = −12.','Hasil: 2x² + 5x − 12.']}],
ringkasan:['Jabarkan dengan distributif.','Kenali pola kuadrat dan selisih kuadrat.']});
T({id:'plsv',d:'alj',nama:'Persamaan Linear Satu Variabel',kelas:7,level:2,
konsep:['Persamaan linear satu variabel berbentuk ax + b = c dengan a ≠ 0.','Selesaikan dengan melakukan operasi yang sama di kedua ruas sampai variabel sendirian.'],
rumus:['ax + b = c ⇒ x = (c − b)/a'],
contoh:[{q:'Selesaikan 3(x − 2) = x + 8.',langkah:['Jabarkan: 3x − 6 = x + 8.','Kurangi x: 2x − 6 = 8.','Tambah 6: 2x = 14, maka x = 7.']}],
ringkasan:['Jaga keseimbangan kedua ruas.','Periksa jawaban dengan substitusi.']});
T({id:'ptlsv',d:'alj',nama:'Pertidaksamaan Linear',kelas:7,level:2,
konsep:['Pertidaksamaan memakai tanda <, >, ≤, atau ≥. Penyelesaiannya berupa himpunan nilai.','Jika kedua ruas dikali atau dibagi bilangan negatif, tanda pertidaksamaan dibalik.'],
rumus:['a > b dan k < 0 ⇒ ka < kb'],
contoh:[{q:'Selesaikan 5 − 2x ≥ 11.',langkah:['Kurangi 5: −2x ≥ 6.','Bagi −2 dan balik tanda: x ≤ −3.']}],
ringkasan:['Kali/bagi negatif → balik tanda.','“Paling banyak” berarti ≤, “paling sedikit” berarti ≥.']});
T({id:'spldv',d:'alj',nama:'Sistem Persamaan Linear Dua Variabel',kelas:8,level:3,
konsep:['SPLDV terdiri dari dua persamaan linear dengan dua variabel yang harus dipenuhi bersamaan.','Metode: substitusi, eliminasi, gabungan, atau grafik (titik potong dua garis).'],
rumus:['a₁x + b₁y = c₁','a₂x + b₂y = c₂'],
contoh:[{q:'x + y = 10 dan x − y = 4.',langkah:['Jumlahkan kedua persamaan: 2x = 14, x = 7.','Substitusi: 7 + y = 10, y = 3.']}],
ringkasan:['Modelkan cerita ke dua persamaan.','Cek solusi pada kedua persamaan.']});
T({id:'pola',d:'alj',nama:'Pola Bilangan, Barisan, dan Deret',kelas:8,level:2,
konsep:['Barisan adalah urutan bilangan dengan pola tertentu. Barisan aritmetika memiliki beda tetap; barisan geometri memiliki rasio tetap.','Deret adalah jumlah suku-suku barisan.'],
rumus:['Aritmetika: Uₙ = a + (n − 1)b','Jumlah: Sₙ = n/2 × (a + Uₙ)','Geometri: Uₙ = a × rⁿ⁻¹'],
contoh:[{q:'Cari suku ke-20 dari 3, 7, 11, …',langkah:['a = 3, b = 4.','U₂₀ = 3 + 19×4 = 79.']}],
ringkasan:['Cek selisih (aritmetika) atau perbandingan (geometri).','Deret = jumlah suku.']});
T({id:'fungsi',d:'alj',nama:'Relasi dan Fungsi',kelas:8,level:2,
konsep:['Relasi menghubungkan anggota dua himpunan. Fungsi adalah relasi yang memasangkan setiap anggota domain dengan tepat satu anggota kodomain.','Range adalah himpunan hasil yang benar-benar dipakai. Fungsi dapat disajikan dengan diagram panah, tabel, pasangan berurutan, rumus, atau grafik.'],
rumus:['f(x) = ax + b','Gradien: m = (y₂ − y₁)/(x₂ − x₁)'],
contoh:[{q:'f(x) = 2x − 1. Tentukan f(5).',langkah:['Ganti x dengan 5.','f(5) = 2×5 − 1 = 9.']}],
ringkasan:['Domain = asal, kodomain = kawan, range = hasil.','Satu masukan hanya boleh punya satu keluaran.']});
})();
