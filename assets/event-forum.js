/* PERPAKSINAS – event forum.
   Dipakai di beranda (event yang belum selesai) dan profil forum (riwayat event).
   Event tampil sampai waktu selesai (atau 1 hari setelah mulai bila selesai kosong).
   Setelah itu hilang dari beranda, tetapi tetap ada di riwayat profil forum. */
(function () {
  var SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A';
  var TZ = 'Asia/Jakarta';
  var SELECT = 'select=id,judul,deskripsi,tanggal_mulai,tanggal_selesai,lokasi,tautan,poster_url,forums(nama,slug)';

  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  var fmtTanggal = function (iso) {
    return new Date(iso).toLocaleString('id-ID', {
      timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }) + ' WIB';
  };

  // Waktu akhir tampil: tanggal_selesai, atau 1 hari setelah mulai bila selesai kosong.
  var akhirMs = function (ev) {
    if (ev.tanggal_selesai) return new Date(ev.tanggal_selesai).getTime();
    return new Date(ev.tanggal_mulai).getTime() + 24 * 60 * 60 * 1000;
  };

  // Beranda menyembunyikan event mulai 00.00 WIB hari setelah hari terakhir acara.
  // Hari terakhir = tanggal_selesai, atau tanggal_mulai bila selesai kosong.
  var beranda_sampai = function (ev) {
    var ref = ev.tanggal_selesai || ev.tanggal_mulai;
    var ymd = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ref));
    return Date.parse(ymd + 'T00:00:00+07:00') + 24 * 60 * 60 * 1000;
  };

  var statusEvent = function (ev, now) {
    if (now < new Date(ev.tanggal_mulai).getTime()) return { label: 'Akan datang', cls: 'akan' };
    if (now <= akhirMs(ev)) return { label: 'Berlangsung', cls: 'jalan' };
    return { label: 'Selesai', cls: 'selesai' };
  };

  // Ringkas teks untuk kartu: spasi dirapikan, dipotong di batas kata, diberi "…".
  var ringkas = function (teks, maks) {
    var t = String(teks).replace(/\s+/g, ' ').trim();
    if (t.length <= maks) return t;
    var potong = t.slice(0, maks);
    var spasi = potong.lastIndexOf(' ');
    if (spasi > maks * 0.6) potong = potong.slice(0, spasi);
    return potong.replace(/[\s,.;:\-]+$/, '') + '\u2026';
  };

  var isHttps = function (u) { return typeof u === 'string' && /^https:\/\//.test(u); };

  // Poster hanya path relatif aman (bukan URL eksternal atau javascript:).
  // Path poster relatif (assets/...) dibuat absolut supaya tidak rusak di /forum-detail/<slug>.
  var posterSrc = function (u) { return u.charAt(0) === '/' ? u : '/' + u; };
  var posterAman = function (ev) {
    return typeof ev.poster_url === 'string' && !!ev.poster_url && !/^(https?:|\/\/|javascript:)/i.test(ev.poster_url);
  };

  var buatKartu = function (ev, now, opsi) {
    var st = statusEvent(ev, now);
    var kartu = el('article', 'ev-card');
    if (posterAman(ev)) {
      var img = el('img', 'ev-poster');
      img.src = posterSrc(ev.poster_url); img.alt = ev.judul; img.loading = 'lazy';
      kartu.appendChild(img);
    }
    if (opsi.gaya === 'blok') {
      var d = new Date(ev.tanggal_mulai);
      var blok = el('div', 'ev-tgl-blok');
      blok.appendChild(el('div', 'ev-tgl-hari', new Intl.DateTimeFormat('id-ID', { timeZone: TZ, day: '2-digit' }).format(d)));
      blok.appendChild(el('div', 'ev-tgl-bulan', new Intl.DateTimeFormat('id-ID', { timeZone: TZ, month: 'short', year: 'numeric' }).format(d)));
      var meta = el('div', 'ev-tgl-meta');
      meta.appendChild(el('span', 'ev-badge ' + st.cls, st.label));
      meta.appendChild(el('span', '', new Intl.DateTimeFormat('id-ID', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d) + ' WIB'));
      var baris = el('div', 'ev-tgl-row');
      baris.appendChild(blok);
      baris.appendChild(meta);
      kartu.appendChild(baris);
    } else {
      var tl = el('div', 'ev-tl');
      tl.appendChild(el('span', 'ev-dot ' + st.cls));
      var teks = el('div', '');
      teks.appendChild(el('div', 'ev-tl-tgl', fmtTanggal(ev.tanggal_mulai)));
      teks.appendChild(el('div', 'ev-tl-status ' + st.cls, st.label));
      tl.appendChild(teks);
      kartu.appendChild(tl);
    }
    kartu.appendChild(el('h3', '', ev.judul));
    if (opsi.tampilForum && ev.forums) {
      var f = el('p', 'ev-forum');
      var fa = el('a', '', ev.forums.nama);
      fa.href = '/forum-detail/' + encodeURIComponent(ev.forums.slug);
      f.appendChild(fa);
      kartu.appendChild(f);
    }
    if (ev.lokasi) kartu.appendChild(el('p', 'ev-lokasi', ev.lokasi));
    if (opsi.tampilDeskripsi && ev.deskripsi) kartu.appendChild(el('p', 'ev-desk', ringkas(ev.deskripsi, 140)));
    var detail = el('button', 'ev-detail', 'Lihat detail');
    detail.type = 'button';
    detail.addEventListener('click', function () { bukaDetail(ev); });
    kartu.appendChild(detail);
    return kartu;
  };

  // Popup detail. Tombol tautan event hanya muncul di dalam popup, dan hanya bila tautan https.
  var bukaDetail = function (ev) {
    var pemicu = document.activeElement;
    var lapis = el('div', 'ev-lapis');
    var dialog = el('div', 'ev-dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', ev.judul);
    var tutup = el('button', 'ev-tutup', 'Tutup');
    tutup.type = 'button';
    dialog.appendChild(tutup);
    if (posterAman(ev)) {
      var img = el('img', 'ev-poster');
      img.src = posterSrc(ev.poster_url); img.alt = ev.judul;
      dialog.appendChild(img);
    }
    var st = statusEvent(ev, Date.now());
    var atas = el('div', 'ev-meta');
    atas.appendChild(el('span', 'ev-badge ' + st.cls, st.label));
    atas.appendChild(el('span', '', fmtTanggal(ev.tanggal_mulai)));
    dialog.appendChild(atas);
    dialog.appendChild(el('h3', '', ev.judul));
    if (ev.forums) dialog.appendChild(el('p', 'ev-forum', ev.forums.nama));
    if (ev.lokasi) dialog.appendChild(el('p', 'ev-lokasi', ev.lokasi));
    if (ev.deskripsi) {
      ev.deskripsi.split(/\n\s*\n/).forEach(function (para) {
        if (para.trim()) dialog.appendChild(el('p', 'ev-desk', para.trim()));
      });
    }
    if (isHttps(ev.tautan)) {
      var t = el('a', 'ev-link-btn', 'Buka tautan event');
      t.href = ev.tautan; t.target = '_blank'; t.rel = 'noopener noreferrer';
      dialog.appendChild(t);
    }
    lapis.setAttribute('data-lenis-prevent', '');
    lapis.appendChild(dialog);
    document.body.appendChild(lapis);
    document.body.style.overflow = 'hidden';
    if (window.perpLenis) window.perpLenis.stop();
    var tutupPopup = function () {
      document.removeEventListener('keydown', onKey);
      lapis.remove();
      document.body.style.overflow = '';
      if (window.perpLenis) window.perpLenis.start();
      if (pemicu && pemicu.focus) pemicu.focus();
    };
    var onKey = function (e) { if (e.key === 'Escape') tutupPopup(); };
    tutup.addEventListener('click', tutupPopup);
    lapis.addEventListener('click', function (e) { if (e.target === lapis) tutupPopup(); });
    document.addEventListener('keydown', onKey);
    tutup.focus();
  };

  var ambil = function (query) {
    return fetch(SUPABASE_URL + '/rest/v1/events?' + SELECT + '&' + query, {
      headers: { 'apikey': SUPABASE_KEY }
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  };

  // Beranda: hanya event yang belum selesai. Bagian disembunyikan bila kosong.
  var beranda = function (listEl, sectionEl) {
    ambil('status=eq.terbit&order=tanggal_mulai.asc').then(function (rows) {
      var now = Date.now();
      var aktif = rows.filter(function (ev) { return now < beranda_sampai(ev); });
      listEl.textContent = '';
      if (!aktif.length) { sectionEl.hidden = true; return; }
      aktif.forEach(function (ev) {
        listEl.appendChild(buatKartu(ev, now, { tampilForum: true, tampilDeskripsi: true, gaya: 'blok' }));
      });
      sectionEl.hidden = false;
    }).catch(function () { sectionEl.hidden = true; });
  };

  // Profil PERPAKSINAS: kalender bulanan semua kegiatan forum. Klik kegiatan membuka profil forum penyelenggara.
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var kunciHari = function (iso) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  };

  var kalender = function (rootEl, sectionEl) {
    ambil('status=eq.terbit&order=tanggal_mulai.asc').then(function (rows) {
      if (!rows.length) { sectionEl.hidden = true; return; }
      var perHari = {};
      rows.forEach(function (ev) {
        var k = kunciHari(ev.tanggal_mulai);
        (perHari[k] = perHari[k] || []).push(ev);
      });
      var now = Date.now();
      var awal = rows.find(function (ev) { return new Date(ev.tanggal_mulai).getTime() >= now; }) || rows[rows.length - 1];
      var tahun = +kunciHari(awal.tanggal_mulai).slice(0, 4);
      var bulan = +kunciHari(awal.tanggal_mulai).slice(5, 7) - 1;
      var pilih = null;

      var render = function () {
        rootEl.textContent = '';
        var head = el('div', 'kal-head');
        var prev = el('button', 'kal-nav', '‹');
        prev.type = 'button'; prev.setAttribute('aria-label', 'Bulan sebelumnya');
        var judul = el('div', 'kal-judul', BULAN[bulan] + ' ' + tahun);
        var next = el('button', 'kal-nav', '›');
        next.type = 'button'; next.setAttribute('aria-label', 'Bulan berikutnya');
        prev.addEventListener('click', function () {
          bulan--; if (bulan < 0) { bulan = 11; tahun--; } pilih = null; render();
        });
        next.addEventListener('click', function () {
          bulan++; if (bulan > 11) { bulan = 0; tahun++; } pilih = null; render();
        });
        head.appendChild(prev); head.appendChild(judul); head.appendChild(next);
        rootEl.appendChild(head);

        var grid = el('div', 'kal-grid');
        HARI.forEach(function (h) { grid.appendChild(el('div', 'kal-wd', h)); });
        var offset = (new Date(Date.UTC(tahun, bulan, 1)).getUTCDay() + 6) % 7;
        for (var i = 0; i < offset; i++) grid.appendChild(el('div', 'kal-kosong'));
        var jumlah = new Date(Date.UTC(tahun, bulan + 1, 0)).getUTCDate();
        for (var d = 1; d <= jumlah; d++) {
          (function (d) {
            var key = tahun + '-' + p2(bulan + 1) + '-' + p2(d);
            var ada = perHari[key] || [];
            var sel = el('button', 'kal-sel' + (ada.length ? ' ada' : '') + (pilih === key ? ' aktif' : ''), String(d));
            sel.type = 'button';
            sel.setAttribute('aria-label', d + ' ' + BULAN[bulan] + (ada.length ? ', ' + ada.length + ' kegiatan' : ''));
            if (ada.length) sel.appendChild(el('span', 'kal-dot'));
            sel.addEventListener('click', function () { pilih = pilih === key ? null : key; render(); });
            grid.appendChild(sel);
          })(d);
        }
        rootEl.appendChild(grid);

        var prefix = tahun + '-' + p2(bulan + 1);
        var daftar = pilih
          ? (perHari[pilih] || [])
          : Object.keys(perHari).filter(function (k) { return k.indexOf(prefix) === 0; }).sort()
              .reduce(function (acc, k) { return acc.concat(perHari[k]); }, []);

        var list = el('div', 'kal-list');
        if (!daftar.length) {
          list.appendChild(el('p', 'kal-kosong-txt', 'Tidak ada kegiatan' + (pilih ? ' pada tanggal ini.' : ' di bulan ini.')));
        }
        var fmtJam = new Intl.DateTimeFormat('id-ID', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
        daftar.forEach(function (ev) {
          var st = statusEvent(ev, now);
          var item = el(ev.forums && ev.forums.slug ? 'a' : 'div', 'kal-item');
          if (ev.forums && ev.forums.slug) item.href = '/forum-detail/' + encodeURIComponent(ev.forums.slug);
          item.appendChild(el('span', 'kal-tgl', fmtJam.format(new Date(ev.tanggal_mulai)) + ' WIB'));
          item.appendChild(el('strong', '', ev.judul));
          if (ev.forums) item.appendChild(el('span', 'kal-forum', ev.forums.nama));
          item.appendChild(el('span', 'ev-badge ' + st.cls, st.label));
          list.appendChild(item);
        });
        rootEl.appendChild(list);
      };

      render();
      sectionEl.hidden = false;
    }).catch(function () { sectionEl.hidden = true; });
  };

  // Profil forum: seluruh riwayat event forum, terbaru di atas.
  var riwayat = function (listEl, forumId) {
    listEl.textContent = '';
    listEl.appendChild(el('div', 'meta', 'Memuat event...'));
    ambil('status=eq.terbit&forum_id=eq.' + encodeURIComponent(forumId) + '&order=tanggal_mulai.desc').then(function (rows) {
      var now = Date.now();
      listEl.textContent = '';
      if (!rows.length) { listEl.appendChild(el('p', '', 'Belum ada event.')); return; }
      rows.forEach(function (ev) {
        listEl.appendChild(buatKartu(ev, now, { tampilForum: false, tampilDeskripsi: false }));
      });
    }).catch(function () {
      listEl.textContent = '';
      listEl.appendChild(el('p', '', 'Riwayat event belum dapat dimuat.'));
    });
  };

  window.PaksiEvent = { beranda: beranda, riwayat: riwayat, kalender: kalender };
})();
