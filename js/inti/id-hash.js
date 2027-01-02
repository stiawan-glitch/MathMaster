/* ID soal berbasis hash konten (menggantikan penomoran urut "bulat-1", "bulat-2", …).
   Muat SETELAH semua berkas js/soal/ dan js/inti/penyimpanan.js, SEBELUM main.js.
   ID baru tidak berubah walau soal disisipkan, dipindah, atau dihapus.
   ID berubah hanya bila isi soal (materi, jenis, teks, pilihan/kunci, gambar) diubah. */
(function () {
  const KEY = 'mathmaster_v1', CADANGAN = KEY + '_sebelum_hash';

  /* cyrb53: hash 53-bit, sinkron, jalan juga lewat file:// */
  function cyrb53(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  /* Pembahasan, rumus, tingkat, dan kognitif sengaja tidak ikut, agar boleh diperbaiki tanpa mengubah ID. */
  const hashSoal = q => cyrb53(JSON.stringify([q.t, q.type, q.q, q.o, q.a, q.benar, q.salah, q.s, q.fig]));

  const dipakai = new Set();
  MM.QUESTIONS.forEach(q => {
    const dasar = q.t + '-h' + hashSoal(q);
    let id = dasar, n = 2;
    while (dipakai.has(id)) id = dasar + '-' + n++;
    if (id !== dasar) console.warn('Soal kembar:', q.t, q.q);
    dipakai.add(id);
    q.id = id;
  });

  /* Peta ID lama -> hash. DIBEKUKAN dari urutan bank soal sebelum perubahan ini,
     jadi JANGAN diubah walau soal nanti ditambah atau dipindah. */
  const LAMA = {
    bulat: '1qet7iw64fi 1hal4fc5oih 2b8c1l4s1f cwidh6yq28 xqahr7wszk 1wx1t7i8cib j6sk6o4r3z 1m9tbgdanag j6fnebwyxv 2941yu661vf 23wcw2e69nw vksqg0f475',
    rasional: '1prtixw5xpe 1gcvxd2qklr 256qi1eoa5f pzlak1k6hn 2089bpu1j7x neeht3ieh7 1mqajnilbr2 2aw6bii0a2o 2g22n72je27 fahl0q12m8 2i77hjxz6y r6xj6ev1kz',
    pecahan: '1nresncslzi s2i2rjtzuz st0dzusw9a 27fbepgeeri 1ouorn0dys1 213a4zm4lg3 wkx6m0fiak xw7r0gw1tb 1z52ufzgz1z wy8if06w3m 19waa9ewjyz mggay0nrv1 9q1kpde04p',
    persen: '1541ja5b7v4 21tzpmd20vn 11rr9vqtr6g 1gtspr5flob e6ylfdz6td 2c6x29qbomc 14179ztc2yx uf3l8oovk 1vz70ywfyoz cc2z491gi3 fj1lcu3p53 1zrizplxet8',
    banding: '247t4vte75d u3b6gaerug i4r7zpdkeq 1899t8ohgfm upslg6dxjx 2256qsgpyp2 11pmnsz12ia fvobd6m3o1 bensrrq9n8 wfm764bzub 286nzeh0nof hgr9ek2lsl',
    pangkat: 'gh9o68wydc 1w3ps9s1096 16k7lq283ug 5z31yhllmr 28hjo56n3a6 18pvqhfe4ca dqhqkiqjt0 7n1xpk9688 dtss977odn vsx5fxjbvo 1bdhgeoz4v2 15dng512ktc',
    campuran: '28ow2fm7iwj 21plk1o4fuf oa34v5qa5a 25ird2ojabk 7cc4a74gpy pmfstycpvc 26rgfch6hgr 25h7gz2pg7j 1ciodc54384 28s1ex4jtmw 1h8oqk5recg uyye5753j9',
    bentuk: '1c5giibj49q 2g7bye5rq1c 8ya48ezirx 2cgfgzn6pyq o9flrrdvq9 qhatwvj4p4 s4ojz7n564 24v5smqz229 7j56m2j9wr 26em09ulzxl 190wg5tket8 2cwcbcwsgyh ivlrdvyaou 2gglvjk93lh ut6ak5re2x 1bbnzz9na6y ixmtypumqi jnrkda34r 22qo3c7547r fx9618wo83 2ebiyjwt0ci 5gvpn9dmdy bfs92db082 1hbvx64t3tb bh28la6fp3 1kfmjdl7kt5 1ec6z7mq3am wl75hq7r2k 1iicdasnq75 1ezj9gukeas 181xw92na36 7kz8b96i2x 1kybsdoip5c 20vkvvkvuf8 aj8dxq2lkv vhzogmfidf xcziha8pqy 2bv84rlp3n0 1u0qywkyzg6 1lbm039xg74 20siy1dzlps 1mke1r3klvu 2212uja0be3',
    operasi: '1552myuugi6 1opb5mtrj9y 9pgws719g3 x6oebklw4e pyy80erbfj 1nhvf3vbm4 a1ya36dtoz 119tb8xuwr1 v3l9mix48a 19lmzy24sti 1x13fmazqsl 19sh0y8ljqg 113wymmt9d0 bkpyozio3w 2gh0ljxx2vn 207hqlg53o0 bsewm71kuu 1xaq0oz86lu eqel0tqc9x 13uyi62gaka hesu2ulj9v oeifpej8o2 1b7gg9xmy6c 2gcfng0tc9t 1fh7gun02cz 2r1cy5eorl 20umsud7s0x 88bh0z9bi4 28yg5pqeqwd 1prc89b8rz5 2fxtb85hjm9 8he7agmrxl 2bdlb37eeew 1puce9nn39l t63n9pza72 2e1h3lvzmcd 12fohtiie8i vy0tymxrct 25u7hddwha0 tnrhf07yuc vq9904b153 22rzjov0a9i 2c37fpc6knm',
    plsv: 'vtalx72o3i 10l8auz7gyc ddpbmj8j0c 19ttxlyjvv4 w3z4zva9x8 fdpyu49mf8 3vliqc6aft z3dpk8x3o1 13ii3pm97nd 2enu6mhb7dx 2g9vybmezr3 28h3ls5xld0 1k5zvtueeyq 3emkr741m1 dbp0j5p460 1xutn32djlm adz5xrcz8y 1oaqlrsuzzi 8mtk6s6h6t dd4eav7nfp 24w5e3b9tl9 iwcl9ff83y t6wrgv8x0g 1wfh6ajyu4x 2420bg4v25w 1m0wa8nksh6 93tm261y8i 2ezum1vfohj 2e6rn73pf46 so5lz4330z 28kxhvzfgh2 18fq7z723yo 26q0em1ufyu 1k8n5rwl3rw 2efctj8ia9w 1f5mdrru63e 1ulz6bkzmaj 212ba9jle62 1wdquwt05j7 2as32s12s0d 1mzclbgeips hqvmqmn14s 1jt6vv0c2dt',
    ptlsv: '1mbv40mxk3r vb1trahql8 1x86rstrwo6 2fg8bzi4lkr 191a5rrd2sh 1zjno6uponj 1grgw431n2y 1sqek89lmm 1ac7wyvr89d 2ep6wrdku5d xzjq82wg3g 2d4fhb5bnyl bc7gh2vl2b zegcv7zbyv 1z1x1alos4a cbx5wlp8vs 1exulam22r8 gjoouas7fx l5lio1ovxs 1p7zhurz70q 2abmhrnzj20 1f3y4ixoxm5 2cpp04o46h7 1uygvye9tog 2dp2ebva5kr ie4u2l13ak 16tgw2habkh 1114m1whthl 1pbovovlryg ai3ww8xxvq 1fa1p767qtb jy1ly063hs 11cd0nolwve wro7qfjqhw cjrce1f8jt 1dx4xhisfj6 arm6ol25ta fx7kd3v4uz dbz1i0ypc1 1hntbf210ar mepqun8w5f 18ojowr06sg 1jri2jl9ucr',
    spldv: 'jcwje89yu8 2eu8nr2ptex u9ul10li01 1dg2obyu8o 2g7v9bazp3j 604ziesxha 20wq9vmy6xe oltb1ok4ca 5xa3nlvo62 10i1w3tvluw gvy7fsv79m 18lzry5nnk2 2ct6ontwhjj 1jv1lh1cg1w g5ohe7ru0c 29k3q6fdhu gb18d72e40 1h944wn9u4j 1b94f7e9u1e 1gj0w4y2tyx 19gzqbgl0ch rmozeqo5mc 2dd2qy3k5cm lxgjnu7cb4 11o50r3vpjo kp1tqwsplv z27ewp37b4 1cdsv9cb9jy z82uajr34p 205495n7o77 10ol5rf4o0o 1tlys9fmp61 2gcfayyqfd9 fgu7n7u0m8 3wu75boimr 1hobxk004zt 117qiwdvydx 1a1uo3nwef1 2fpabhajh9z 17t0v66bl7v 23uliz76q83 qnst02lzpc kaawh3ey17',
    pola: 'w9r3tq396v 13zm2zl6rxm a4eo8pw6p4 z4hzki0s 1s2w4rjewmk 28cxp3qruyk 2280bc9nbfo bqpvihiarv 24ryee6h9vv asi65x77he 2eh39sozmna 226ww47yss6 wmlyof71wl 1jumv2bcjrd jwzba7q3yk 1ydrakwo3ls eru7hlax31 21v16e8smbg l6xpaxeow6 2dgw45n7u3n 19a0bk267fn 1ata9fzf8wx nno1llqmym 288ja8em7sx 1ilk719kq4h 23ypzwmdl4n 1gfx1h62j2q 17pfmkse4tb 289zyimj3h4 1tl5peye9hd 1ipt8io4vsj 1k3u6yoc4j2 3c5vpgiw9l 12gjyriwlj4 11zvcemdat 1zuuic0pcev pv8g9phbw9 lkmyz06sem 1lc25bznu1v 1jh4mcqdp6m 1gphsb95c7i 1pbb6x7sza8 ncqgtgzzwn',
    fungsi: '2fpr3anw1hr 2co8sm1cwa7 179lw8ob51z 1swwv2x3pnd ezcvyakaoz 1cknwfrffq7 1n5ixdfd8hr 2dp2imbfmb0 17hd1x3fukh 19kzgz83p9k 1cws7ixqcjp 1uc9om9t472 1z6mbuz1gax ars1qkktox 1c1c08yzrer w5a9fseaws hbt5h6hpha 7vyppaw11s 10nsc3x5ob7 1ekyxypw8vn 1a5tlrdmqeg 1jsogwzf5xf lbinuoj6ga 1g501czgq4a 2foiv2h7wo2 23pxdrmqkpc hfw8djxuvd 2az11a644ou 1jhbblx8jwi e9406a3jha 2dxevzav1nr 1jpj2e1m7l4 qay5w5shyu 16r8ma9es12 ztjiu5qnoq 1uu6m0ocvnv 29ptr2iw5xc 1ancas4inqa 2fzqv3k8vf0 yro5l0rqfr 27irqdczacr 1aq3otdu3d0 qxm9qpchz6',
    sudut: '11bt3vpvpo5 9a3xroer9z 6neol1it3e phhzivl940 23dle4cbsg 2370dls0bw vioo507ucp 1plixdt0hjh 1fqe7793hxa 1o9ghi7kb4f mpo9i3z2lw 1kr0pnpqqq5',
    datar: '26lczj8vvzu ycuhadk9yn 2ao11rd64ll ga97g1mm4k ki31meg7xr 1q98g1h7z48 1371ek9z71e 14hi9e6gmcb btmd87y3pn i40iv8pcwq ub55t3ra7o 8btmfgwh30',
    ruang: '19opga21nhn o2zy3dhapw xbme8qkifc 25v7h171id1 1mrixde9z0a wx1ojstgle 2e0mfvhc7hk npcvr7ghcj fju7dlen00 1eo3fddc1gv 21cq3zzkn1g 1yxa0gi0k63',
    luas: '1kqu0ko624q txpgyfn725 2bbtpsuj3ue 19ku7g12gnf 1avoiflfuf2 18xajvgjb9u 1gaar6v5rio 1yi6xdhmfcj 10c12cslx8v 1x0udb3dcxu 2dekp7pdz13 1dkog1cwsti',
    volume: '19sdc6gwkyt rtvq43x0lu uk95g3iogb 1u4rti1cdw9 1y3ocjh0jsr 1v2kjar1zcz gs6030kq44 1rp95wflspc 12qg07z7oqe 1v4cdv9wppl 1ywdcr8urm6 1mseoih7gni',
    pythagoras: 'gsh1mz59kz 1krtgnm1b1y 1pcqv01awzj 11bhodsa4fm 27p66yaojry q559hv6rj5 18hpr0vrrj8 266kuxyb2oq 7hvtqskohy igzf140c3s 120owdtraas 2fr8h8wbssm',
    sebangun: '9btkg1tger 1m15j5xoj3g 1u2cv7ywtuf 21hqk40vya1 htd1txeoa6 1yipob8cmav kqcw2sgzex mryvxb263i 1f3f5nmyfr 12l5fl0f8d6 1vsggxxkfgg 21ofqxwus3g',
    transformasi: '1xlk20a9718 16l8a4q5dag 11a6pubdffa tp3nnr5mt 1ajb4t209an 2f3l8l9e92j fbf1faunm9 2dcsa73gc5v 1s5c0k4bvlt 1e4bmheh3ke ye8w2fl97g 4uylccgw0h',
    penyajian: 'oihdupr3z2 1j9e2cqzrqk 1wmd2pq5kll pvnv1rkaka 1j28ov9atb5 cdup8z96hd 1rjnsgy326y txjtva5ncv yl51a32t66 277hbk2ef0u 1mj8j3axo6v uqpbwb7e1i',
    diagram: '2e1l0nz495c j8fi1q4e1n 16hkzrt6wvx 1rytzca3dex 1eeiam0wq9v us7uvj04ql zx4pb7bwqw 1k5bhc7bqqt 1xox5s5udz1 2ednc8b2wbr 25jaqlld6b1 15zu56oiqdt',
    pusat: 'vu3wct210b rfl0rb88v 161oz3m1xli 631g17ephn 2fqc7wvc1fq 15915lplphl lvku7ilm5d 13jxv5uv0ag 1xfgeqx9apr 261ofrrfa77 rum14gs0fu sd9wsr6w82',
    jangkauan: '1xauo81hgzf 15go64f1rxq 1sjpfv4f0lh 17ziht0we4f 14cjo55akqw us4l7syc20 26w9jnzdvcc ks6ds63tb7 2c9ekze9r4n 1s4zb6lz8qm uwaarrcbzm b3f5hojegy',
    peluang: 'et030au3wx 134angosj1q 1q1ewqdtqau 1d7gd5payns 1xfyps55jmx 1sgiedzmewo 199o7lg0b50 1x1mlu61xfp i6t89tg6y0 1t7pk4nwv44 1yvid0tukb6 25j5ui1hb0i'
  };

  const idBaru = id => {
    const m = typeof id === 'string' && /^([a-z]+)-(\d+)$/.exec(id);
    const h = m && Object.prototype.hasOwnProperty.call(LAMA, m[1]) && LAMA[m[1]].split(' ')[m[2] - 1];
    return h ? m[1] + '-h' + h : id;
  };

  /* Ganti ID lama di data progres. Mengembalikan true bila ada yang berubah. */
  function migrasi(d) {
    if (!d || typeof d !== 'object') return false;
    let berubah = false;
    const ganti = id => { const b = idBaru(id); if (b !== id) berubah = true; return b; };
    const daftar = a => Array.isArray(a) ? a.map(ganti) : a;
    const kunci = o => o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [ganti(k), v])) : o;
    const entri = a => Array.isArray(a) && a.forEach(x => { if (x) x.id = ganti(x.id); });

    entri(d.answers);
    if (Array.isArray(d.exams)) d.exams.forEach(x => x && entri(x.review));
    d.favs = daftar(d.favs);
    d.hard = daftar(d.hard);
    d.solved = kunci(d.solved);
    const e = d.exam; /* simulasi yang sedang berjalan */
    if (e && typeof e === 'object') {
      e.ids = daftar(e.ids);
      e.perms = kunci(e.perms);
      e.ans = kunci(e.ans);
      e.flags = kunci(e.flags);
    }
    return berubah;
  }

  /* Migrasi harus terjadi sebelum store membaca data, karena store membuang ID yang tak dikenal. */
  const muatAsli = MM.store.load, imporAsli = MM.store.importJSON;
  MM.store.load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (migrasi(d)) {
          if (!localStorage.getItem(CADANGAN)) {
            try { localStorage.setItem(CADANGAN, raw); } catch (e) { console.warn('Cadangan tidak tersimpan', e); }
          }
          try { localStorage.setItem(KEY, JSON.stringify(d)); }
          catch (e) {
            /* penyimpanan penuh: korbankan cadangan agar progres hasil migrasi tetap tersimpan */
            localStorage.removeItem(CADANGAN);
            localStorage.setItem(KEY, JSON.stringify(d));
          }
        }
      }
    } catch (e) { console.warn('Migrasi ID soal gagal', e); }
    muatAsli();
  };
  /* Berkas ekspor lama (ID bernomor) tetap bisa diimpor */
  MM.store.importJSON = text => {
    const o = JSON.parse(text);
    if (o && o.data) migrasi(o.data);
    imporAsli(JSON.stringify(o));
  };

  MM.hashSoal = hashSoal;
})();
