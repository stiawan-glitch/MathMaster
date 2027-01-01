(function(){const T=MM.addTopic;
T({id:'sudut',d:'geo',nama:'Garis dan Sudut',kelas:7,level:1,
konsep:['Sudut berpenyiku berjumlah 90°, berpelurus 180°. Sudut bertolak belakang sama besar.','Jika dua garis sejajar dipotong garis transversal: sudut sehadap dan berseberangan sama besar, sudut sepihak berjumlah 180°.','Jumlah sudut dalam segitiga adalah 180°.'],
rumus:['Penyiku: α + β = 90°','Pelurus: α + β = 180°','Segitiga: α + β + γ = 180°'],
contoh:[{q:'Sudut (2x)° dan (x + 30)° saling berpelurus. Cari x.',langkah:['2x + x + 30 = 180.','3x = 150, x = 50.']}],
ringkasan:['Hafalkan pasangan sudut pada garis sejajar.']});
T({id:'datar',d:'geo',nama:'Bangun Datar',kelas:7,level:1,
konsep:['Bangun datar memiliki dua dimensi: segitiga, persegi, persegi panjang, jajar genjang, trapesium, belah ketupat, layang-layang, dan lingkaran.','Setiap bangun dikenali dari sifat sisi, sudut, diagonal, dan simetrinya.'],
rumus:['Jumlah sudut dalam segi-n = (n − 2) × 180°'],
contoh:[{q:'Berapa jumlah sudut dalam segi lima?',langkah:['(5 − 2) × 180° = 540°.']}],
ringkasan:['Persegi adalah persegi panjang sekaligus belah ketupat.']});
T({id:'ruang',d:'geo',nama:'Bangun Ruang dan Jaring-jaring',kelas:8,level:1,
konsep:['Bangun ruang memiliki sisi, rusuk, dan titik sudut. Prisma punya dua alas kongruen; limas punya satu alas dan titik puncak.','Jaring-jaring adalah bukaan bangun ruang menjadi bangun datar. Tabung: dua lingkaran dan satu persegi panjang. Kerucut: satu lingkaran dan satu juring.'],
rumus:['Prisma segi-n: sisi n+2, rusuk 3n, titik sudut 2n','Limas segi-n: sisi n+1, rusuk 2n, titik sudut n+1'],
contoh:[{q:'Berapa rusuk prisma segi enam?',langkah:['Rusuk = 3 × 6 = 18.']}],
ringkasan:['Nama prisma dan limas mengikuti bentuk alasnya.']});
T({id:'luas',d:'geo',nama:'Keliling dan Luas',kelas:7,level:2,
konsep:['Keliling adalah panjang tepi bangun; luas adalah ukuran daerah di dalamnya.','Bangun gabungan dihitung dengan memecahnya menjadi bangun sederhana, lalu dijumlahkan atau dikurangi.'],
rumus:['Persegi panjang: L = p×l, K = 2(p+l)','Segitiga: L = ½×a×t','Trapesium: L = ½×(a+b)×t','Lingkaran: L = πr², K = 2πr','Belah ketupat/layang-layang: L = ½×d₁×d₂'],
contoh:[{q:'Luas lingkaran berjari-jari 7 cm (π = 22/7).',langkah:['L = 22/7 × 7 × 7.','= 154 cm².']}],
ringkasan:['Perhatikan satuan: keliling cm, luas cm².']});
T({id:'volume',d:'geo',nama:'Volume dan Luas Permukaan',kelas:9,level:3,
konsep:['Volume mengukur isi bangun ruang; luas permukaan adalah jumlah luas semua sisinya.','Prisma dan tabung: volume = luas alas × tinggi. Limas dan kerucut: sepertiganya.'],
rumus:['Kubus: V = s³, LP = 6s²','Balok: V = plt, LP = 2(pl+pt+lt)','Prisma: V = La × t','Limas: V = ⅓ × La × t','Tabung: V = πr²t, LP = 2πr(r+t)','Kerucut: V = ⅓πr²t','Bola: V = 4/3 πr³, LP = 4πr²'],
contoh:[{q:'Volume balok 8 × 5 × 3 cm.',langkah:['V = 8 × 5 × 3 = 120 cm³.']}],
ringkasan:['1 liter = 1.000 cm³ = 1 dm³.','Limas/kerucut = ⅓ prisma/tabung dengan alas dan tinggi sama.']});
T({id:'pythagoras',d:'geo',nama:'Teorema Pythagoras',kelas:8,level:2,
konsep:['Pada segitiga siku-siku, kuadrat sisi miring (hipotenusa) sama dengan jumlah kuadrat kedua sisi siku-siku.','Tripel umum: 3-4-5, 5-12-13, 8-15-17, 7-24-25 beserta kelipatannya.'],
rumus:['c² = a² + b²','a = √(c² − b²)'],
contoh:[{q:'Sisi siku-siku 6 cm dan 8 cm. Cari hipotenusa.',langkah:['c² = 36 + 64 = 100.','c = 10 cm.']}],
ringkasan:['Hipotenusa selalu sisi terpanjang, di depan sudut siku-siku.']});
T({id:'sebangun',d:'geo',nama:'Kesebangunan dan Kekongruenan',kelas:9,level:3,
konsep:['Dua bangun kongruen jika bentuk dan ukurannya sama.','Dua bangun sebangun jika sudut yang bersesuaian sama dan sisi yang bersesuaian sebanding.','Jika faktor skala sisi k, maka perbandingan luasnya k².'],
rumus:['a/a′ = b/b′ = c/c′ = k','L/L′ = k²','Syarat kongruen segitiga: SSS, SAS, ASA'],
contoh:[{q:'Tongkat 2 m berbayangan 3 m. Bayangan pohon 12 m. Tinggi pohon?',langkah:['t/12 = 2/3.','t = 8 m.']}],
ringkasan:['Pasangkan sisi yang seletak terhadap sudut sama.']});
T({id:'transformasi',d:'geo',nama:'Transformasi Geometri',kelas:9,level:2,
konsep:['Translasi menggeser, refleksi mencerminkan, rotasi memutar, dan dilatasi memperbesar/memperkecil.','Translasi, refleksi, dan rotasi tidak mengubah ukuran; dilatasi mengubah ukuran dengan faktor skala k.'],
rumus:['Translasi (a,b): (x, y) → (x+a, y+b)','Cermin sumbu-x: (x, −y); sumbu-y: (−x, y)','Cermin y = x: (y, x)','Rotasi 90° berlawanan jarum jam (pusat O): (−y, x)','Rotasi 180°: (−x, −y)','Dilatasi pusat O: (kx, ky)'],
contoh:[{q:'Titik (2, 5) dirotasi 90° berlawanan jarum jam di O.',langkah:['(x, y) → (−y, x).','Bayangan: (−5, 2).']}],
ringkasan:['Perhatikan arah rotasi dan garis cermin.']});
})();
