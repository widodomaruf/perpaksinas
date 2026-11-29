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

  var isHttps = function (u) { return typeof u === 'string' && /^https:\/\//.test(u); };

  // Poster hanya path relatif aman (bukan URL eksternal atau javascript:).
  var posterAman = function (ev) {
    return typeof ev.poster_url === 'string' && !!ev.poster_url && !/^(https?:|\/\/|javascript:)/i.test(ev.poster_url);
  };

  var buatKartu = function (ev, now, opsi) {
    var st = statusEvent(ev, now);
    var kartu = el('article', 'ev-card');
    if (posterAman(ev)) {
      var img = el('img', 'ev-poster');
      img.src = ev.poster_url; img.alt = ev.judul; img.loading = 'lazy';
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
      fa.href = 'forum-detail.html?slug=' + encodeURIComponent(ev.forums.slug);
      f.appendChild(fa);
      kartu.appendChild(f);
    }
    if (ev.lokasi) kartu.appendChild(el('p', 'ev-lokasi', ev.lokasi));
    if (opsi.tampilDeskripsi && ev.deskripsi) kartu.appendChild(el('p', 'ev-desk', ev.deskripsi));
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
      img.src = ev.poster_url; img.alt = ev.judul;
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
    if (ev.deskripsi) dialog.appendChild(el('p', 'ev-desk', ev.deskripsi));
    if (isHttps(ev.tautan)) {
      var t = el('a', 'ev-link-btn', 'Buka tautan event');
      t.href = ev.tautan; t.target = '_blank'; t.rel = 'noopener noreferrer';
      dialog.appendChild(t);
    }
    lapis.appendChild(dialog);
    document.body.appendChild(lapis);
    document.body.style.overflow = 'hidden';
    var tutupPopup = function () {
      document.removeEventListener('keydown', onKey);
      lapis.remove();
      document.body.style.overflow = '';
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

  // Profil PERPAKSINAS: seluruh kegiatan semua forum, terbaru di atas. Bagian disembunyikan bila kosong.
  var semua = function (listEl, sectionEl) {
    ambil('status=eq.terbit&order=tanggal_mulai.desc').then(function (rows) {
      var now = Date.now();
      listEl.textContent = '';
      if (!rows.length) { sectionEl.hidden = true; return; }
      rows.forEach(function (ev) {
        listEl.appendChild(buatKartu(ev, now, { tampilForum: true, tampilDeskripsi: false, gaya: 'riwayat' }));
      });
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

  var CSS = '' +
    '.ev-list { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); margin-top: 18px; }' +
    '.ev-card { background: #fff; border: 1px solid var(--line, #dcdcdc); border-radius: 10px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; }' +
    '.ev-card h3 { margin: 0; font-size: 17px; color: var(--ink, #111); }' +
    '.ev-card p { margin: 0; line-height: 1.6; color: var(--ink, #111); font-size: 14px; }' +
    '.ev-meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; color: var(--muted, #666); }' +
    '.ev-badge { font-weight: 700; text-transform: uppercase; letter-spacing: .05em; padding: 2px 8px; border-radius: 999px; background: #eef2f8; color: #1b2a4a; }' +
    '.ev-badge.jalan { background: #e6f5ea; color: #1b7f3b; }' +
    '.ev-badge.selesai { background: #f1f1f1; color: #555; }' +
    '.ev-forum a, .ev-link { color: var(--navy, #1b2a4a); font-weight: 700; }' +
    '.ev-link { font-size: 14px; }' +
    '.ev-poster { width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 8px; margin-bottom: 4px; }' +
    '.ev-lokasi, .ev-desk { color: var(--muted, #555) !important; }' +
    '.ev-tgl-row { display: flex; gap: 12px; align-items: center; }' +
    '.ev-tgl-blok { background: #1b2a4a; color: #fff; border-radius: 8px; width: 64px; text-align: center; padding: 8px 0; flex-shrink: 0; }' +
    '.ev-tgl-hari { font-size: 24px; font-weight: 700; line-height: 1; }' +
    '.ev-tgl-bulan { font-size: 12px; margin-top: 4px; }' +
    '.ev-tgl-meta { display: flex; flex-direction: column; gap: 6px; font-size: 13px; }' +
    '.ev-tl { display: flex; gap: 10px; align-items: flex-start; font-size: 13px; }' +
    '.ev-tl-tgl { font-weight: 600; }' +
    '.ev-tl-status { color: #555 !important; }' +
    '.ev-tl-status.jalan { color: #1b7f3b !important; }' +
    '.ev-tl-status.akan { color: #1b2a4a !important; }' +
    '.ev-dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; background: #c9d1df; }' +
    '.ev-dot.akan { background: #1b2a4a; }' +
    '.ev-dot.jalan { background: #1b7f3b; }' +
    '.ev-dot.selesai { background: #999; }' +
    '.ev-detail { align-self: flex-start; margin-top: 4px; background: #fff; color: #1b2a4a; border: 1px solid #1b2a4a; border-radius: 8px; padding: 6px 12px; font-size: 13px; font-weight: 600; cursor: pointer; }' +
    '.ev-detail:hover { background: #eef2f8; }' +
    '.ev-lapis { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.45); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1000; }' +
    '.ev-dialog { position: relative; background: #fff; color: #111; border-radius: 12px; width: 100%; max-width: 520px; max-height: 90vh; overflow: auto; padding: 20px; display: flex; flex-direction: column; gap: 10px; }' +
    '.ev-dialog .ev-poster { max-height: 60vh; width: auto; max-width: 100%; align-self: center; }' +
    '.ev-tutup { position: absolute; top: 12px; right: 12px; background: #fff; border: 1px solid #c9d1df; border-radius: 8px; padding: 4px 10px; font-size: 13px; cursor: pointer; }' +
    '.ev-link-btn { align-self: flex-start; background: #1b2a4a; color: #fff; padding: 10px 14px; border-radius: 8px; font-weight: 600; font-size: 14px; text-decoration: none; }' +
    '.ev-slider { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 14px; padding: 4px 2px 12px; }' +
    '.ev-slider > .ev-card { flex: 0 0 min(320px, 85%); scroll-snap-align: start; }' +
    '#event[hidden], #kegiatan[hidden] { display: none !important; }';
  var style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  window.PaksiEvent = { beranda: beranda, riwayat: riwayat, semua: semua };
})();
