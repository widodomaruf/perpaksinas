    (function () {
      var fotoUrl = function (u) { return /^(https?:)?\/\//.test(u) || u.charAt(0) === '/' ? u : '/' + u; };
      var SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co';
      var SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A';
var SITE = 'https://perpaksinas.web.id';
      function setMeta(name, val) {
        var m = document.querySelector('meta[name="' + name + '"]');
        if (!m) { m = document.createElement('meta'); m.name = name; document.head.appendChild(m); }
        m.content = val;
      }
      function setCanonical(url) {
        var c = document.querySelector('link[rel="canonical"]');
        if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c); }
        c.href = url;
      }
      var content = document.getElementById('content');
      var title = document.getElementById('page-title');
      var slugPath = (location.pathname.match(/^\/berita\/([^\/]+)\/?$/) || [])[1];
      var slugLama = new URLSearchParams(location.search).get('slug');
      if (slugLama) { location.replace('/berita/' + encodeURIComponent(slugLama)); return; }
      var slug = slugPath ? decodeURIComponent(slugPath) : null;
      var select = 'judul,slug,ringkasan,isi,published_at,sumber_nama,sumber_url,gambar_url,forums(nama)';
      var KATS = ['perpaksinas', 'tapaksiapi', 'forum'];
      var kat = new URLSearchParams(location.search).get('kat');
      if (KATS.indexOf(kat) < 0) kat = 'perpaksinas';
      var TITLES = { perpaksinas: 'Berita Perpaksinas', tapaksiapi: 'Berita TAPAKSIAPI', forum: 'Berita Forum PAKSI/API' };
      var TLY = {
        perpaksinas: [
          { y: '2022', s: 'Deklarasi pembentukan Perpaksinas di apel akbar TAPAKSIAPI 2022, Jakarta.' },
          { y: '2023', s: 'Munas di Riau meresmikan Perpaksinas. Yudi Ismono terpilih sebagai ketua 2023–2028.' },
          { y: '2024', s: 'Sarasehan Perpaksinas dalam rangkaian TAPAKSIAPI 2024.' },
          { y: '2025', s: 'Sosialisasi pemda Jawa Tengah dan seminar Hakordia Kemenkeu Satu DIY.' },
          { y: '2026', s: 'Seminar di ISI Yogyakarta bersama Forum PAK SIJI DIY dan KPK.' }
        ],
        tapaksiapi: [
          { y: '2021', s: 'Temu aksi tiga hari dalam rangkaian Hakordia.' },
          { y: '2022', s: 'Digelar di Jakarta dengan lebih dari 200 Paksi dan API.' },
          { y: '2023', s: 'Digelar di Jakarta, diikuti 120 Paksi dan API.' },
          { y: '2024', s: 'Sekitar 400 peserta dan tujuh kelas penguatan, termasuk kelas AI.' },
          { y: '2025', s: 'KPK memberi penghargaan Forum Paksi dan API Berdaya di Yogyakarta.' },
          { y: '2026', s: 'Digelar 7–8 Desember di Gedung Juang KPK. Peluncuran Aksiku 2.0 dan E-Learning PADI 2.0.' }
        ]
      };
      var renderTimeline = function (k) {
        var box = document.getElementById('timeline');
        box.textContent = '';
        if (!TLY[k]) { box.hidden = true; return; }
        var wrap = el('div', 'kat-tl');
        wrap.appendChild(el('h2', '', k === 'perpaksinas' ? 'Perjalanan Perpaksinas' : 'Perjalanan TAPAKSIAPI'));
        var track = el('div', 'tl-h');
        TLY[k].forEach(function (it) {
          var card = el('div', 'tl-h-item');
          card.appendChild(el('div', 'tl-year', it.y));
          card.appendChild(el('p', 'tl-text', it.s));
          track.appendChild(card);
        });
        wrap.appendChild(track);
        box.appendChild(wrap);
      };
      var url = SUPABASE_URL + '/rest/v1/berita?select=' + select + '&status=eq.terbit&order=published_at.desc';
      if (slug) url += '&slug=eq.' + encodeURIComponent(slug);
      else url += '&kategori=eq.' + kat;
      var fmt = function (d) { return d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
      var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
      var sourceLine = function (b) {
        var a = el('a', 'btn-src', 'Baca berita asli' + (b.sumber_nama ? ' di ' + b.sumber_nama : '') + ' \u2192');
        if (!/^https:\/\//i.test(b.sumber_url || '')) return null;
        a.href = b.sumber_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        return a;
      };
      if (slug) {
        document.querySelector('.kat-tabs').hidden = true;
        document.getElementById('timeline').hidden = true;
      } else {
        title.textContent = TITLES[kat];
        document.title = TITLES[kat] + ' | PERPAKSINAS';
        setCanonical(SITE + '/berita' + (new URLSearchParams(location.search).get('kat') ? '?kat=' + kat : ''));
        document.querySelectorAll('.kat-tabs a').forEach(function (a) {
          if (a.getAttribute('href') === '/berita?kat=' + kat) a.setAttribute('aria-current', 'page');
        });
        renderTimeline(kat);
      }
      fetch(url, { headers: { 'apikey': SUPABASE_KEY } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (rows) {
          content.textContent = '';
          if (slug) {
            var b = rows[0];
            if (!b) { content.appendChild(el('div', 'meta', 'Berita tidak ditemukan.')); return; }
            document.title = b.judul + ' | PERPAKSINAS';
            setCanonical(SITE + '/berita/' + encodeURIComponent(b.slug));
            setMeta('description', (b.ringkasan || (b.isi || '').replace(/\s+/g, ' ')).slice(0, 155));
            title.textContent = b.judul;
            var box = el('article', 'detail');
            box.appendChild(el('div', 'meta', [b.forums && b.forums.nama, fmt(b.published_at)].filter(Boolean).join(' · ')));
            if (b.gambar_url) { var img = el('img'); img.src = fotoUrl(b.gambar_url); img.alt = ''; box.appendChild(img); }
            (b.isi || b.ringkasan || '').split(/\n\n+/).forEach(function (para) {
              if (para.trim()) box.appendChild(el('p', 'body', para.trim()));
            });
            var srcLink = sourceLine(b); if (srcLink) box.appendChild(srcLink);
            box.appendChild(el('a', 'back', '← Semua berita'));
            box.lastChild.href = '/berita';
            content.appendChild(box);
            return;
          }
          if (!rows.length) { content.appendChild(el('div', 'meta', 'Belum ada berita.')); return; }
          var slider = el('div', 'news-slider');
          var list = el('div', 'news-list');
          rows.forEach(function (b) {
            var a = el('a', 'news-item'); a.href = '/berita/' + encodeURIComponent(b.slug);
            var card = el('article', 'news-card');
            if (b.gambar_url) { var img = el('img'); img.src = fotoUrl(b.gambar_url); img.alt = ''; img.loading = 'lazy'; card.appendChild(img); }
            card.appendChild(el('div', 'meta', [b.forums && b.forums.nama, fmt(b.published_at)].filter(Boolean).join(' · ')));
            card.appendChild(el('h3', '', b.judul));
            card.appendChild(el('p', '', b.ringkasan || ''));
            a.appendChild(card); list.appendChild(a);
          });
          slider.appendChild(list);
          var nav = el('div', 'news-nav');
          var prev = el('button', '', '\u2190 Sebelumnya'); prev.type = 'button';
          var next = el('button', '', 'Berikutnya \u2192'); next.type = 'button';
          var dots = el('div', 'news-dots');
          var dotBtns = rows.map(function (b, i) {
            var d = el('button'); d.type = 'button'; d.setAttribute('aria-label', 'Berita ' + (i + 1));
            dots.appendChild(d); return d;
          });
          nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
          slider.appendChild(nav);
          content.appendChild(slider);

          var items = list.children;
          var current = 0, timer = null, paused = false;
          var goTo = function (i) {
            if (!items.length) return;
            current = (i + items.length) % items.length;
            list.scrollTo({ left: items[current].offsetLeft - list.offsetLeft, behavior: 'smooth' });
            dotBtns.forEach(function (d, k) { d.setAttribute('aria-current', k === current ? 'true' : 'false'); });
          };
          var tick = function () { if (!paused) goTo(current + 1); };
          var start = function () { stop(); timer = setInterval(tick, 5000); };
          var stop = function () { if (timer) clearInterval(timer); timer = null; };
          prev.onclick = function () { goTo(current - 1); start(); };
          next.onclick = function () { goTo(current + 1); start(); };
          dotBtns.forEach(function (d, k) { d.onclick = function () { goTo(k); start(); }; });
          slider.addEventListener('mouseenter', function () { paused = true; });
          slider.addEventListener('mouseleave', function () { paused = false; });
          slider.addEventListener('touchstart', function () { paused = true; }, { passive: true });
          slider.addEventListener('touchend', function () { paused = false; }, { passive: true });
          goTo(0);
          if (items.length > 1) start();
        })
        .catch(function () {
          content.textContent = '';
          content.appendChild(el('div', 'meta', 'Berita belum bisa dimuat. Coba lagi beberapa saat lagi.'));
        });
    })();
