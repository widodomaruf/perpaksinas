    (function () {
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
      var box = document.getElementById('detail');
      var LABEL = { provinsi: 'Forum provinsi', kl: 'Kementerian, lembaga & BUMN', komunitas: 'Komunitas', lainnya: 'Lainnya', kabupaten_kota: 'Kabupaten/Kota', profesi: 'Profesi', bumn: 'BUMN' };
      var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
      var ICON_MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>';
      var ICON_IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>';
      var icon = function (svg) { var w = document.createElement('span'); w.innerHTML = svg; return w.firstChild; };
      // Dummy: isi slug → URL website forum. Nanti pindah ke kolom `website` di tabel forums.
      // embed: true = tampilkan pratinjau iframe (situs harus mengizinkan framing).
      var WEBSITE_DUMMY = {
        'kompak-api-jateng': { url: 'https://kompakapijateng.com/', embed: false },
        'paksiapi-jabar': { url: 'https://paksiapijabar.id/', embed: true }
      };
      var slugPath = (location.pathname.match(/^\/forum-detail\/([^\/]+)\/?$/) || [])[1];
      var slugLama = new URLSearchParams(location.search).get('slug');
      if (slugLama && !slugPath) { location.replace('/forum-detail/' + encodeURIComponent(slugLama)); return; }
      var slug = slugPath ? decodeURIComponent(slugPath) : null;
      var notFound = function () {
        box.textContent = '';
        box.appendChild(el('div', 'fd-box', 'Forum tidak ditemukan.'));
      };
      if (!slug) { notFound(); return; }
      var url = SUPABASE_URL + '/rest/v1/forums?select=id,slug,nama,nama_lengkap,wilayah,kategori,email,instagram,ketua,logo_path&slug=eq.' + encodeURIComponent(slug) + '&limit=1';
      fetch(url, { headers: { 'apikey': SUPABASE_KEY } })
        .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
        .then(function (rows) {
          if (!rows.length) { notFound(); return; }
          var r = rows[0];
          document.title = r.nama + ' | PERPAKSINAS';
          setCanonical(SITE + '/forum-detail/' + encodeURIComponent(r.slug));
          setMeta('description', 'Profil ' + r.nama + (r.wilayah ? ', ' + r.wilayah : '') + ', anggota PERPAKSINAS: wilayah, ketua, dan kontak.');
          box.textContent = '';

          var head = el('div', 'fd-head');
          var logo = el('div', 'forum-logo'); var lg = el('img'); lg.src = r.logo_path ? '/' + r.logo_path + '?v=2' : '/assets/logo-icon-256.webp'; lg.alt = 'Logo ' + r.nama; logo.appendChild(lg); head.appendChild(logo);
          var info = el('div');
          info.appendChild(el('div', 'tag', LABEL[r.kategori] || r.kategori));
          info.appendChild(el('h1', '', r.nama));
          if (r.nama_lengkap) info.appendChild(el('p', 'lengkap', r.nama_lengkap));
          if (r.wilayah) info.appendChild(el('p', '', r.wilayah));
          if (r.ketua) info.appendChild(el('p', 'ketua', 'Ketua: ' + r.ketua));
          head.appendChild(info);
          box.appendChild(head);

          var about = el('div', 'fd-box');
          about.appendChild(el('h2', '', 'Tentang forum'));
          about.appendChild(el('p', '', 'Halaman ini belum diisi oleh pengurus forum.'));
          box.appendChild(about);

          var riwayatBox = el('div', 'fd-box');
          riwayatBox.appendChild(el('h2', '', 'Riwayat event'));
          var riwayatList = el('div', 'ev-list');
          riwayatBox.appendChild(riwayatList);
          box.appendChild(riwayatBox);
          if (window.PaksiEvent) PaksiEvent.riwayat(riwayatList, r.id);

          var site = WEBSITE_DUMMY[r.slug];
          if (site) {
            var kw = el('div', 'fd-box');
            kw.appendChild(el('h2', '', 'Website'));
            var wa = el('a', '', site.url); wa.href = site.url; wa.target = '_blank'; wa.rel = 'noopener noreferrer';
            kw.appendChild(el('p', '', '')); kw.lastChild.appendChild(wa);
            if (site.embed) {
              var frame = el('iframe', 'fd-frame');
              frame.src = site.url; frame.title = 'Pratinjau website ' + r.nama; frame.loading = 'lazy';
              frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-forms');
              frame.referrerPolicy = 'no-referrer-when-downgrade';
              kw.appendChild(frame);
            }
            box.appendChild(kw);
          }

          if (r.email || r.instagram) {
            var kontak = el('div', 'fd-box');
            kontak.appendChild(el('h2', '', 'Kontak'));
            if (r.email) {
              var a = el('a'); a.href = 'mailto:' + r.email;
              a.appendChild(icon(ICON_MAIL)); a.appendChild(document.createTextNode(' ' + r.email));
              kontak.appendChild(el('p', '', '')); kontak.lastChild.appendChild(a);
            }
            if (r.instagram) {
              var ig = el('a'); ig.href = 'https://www.instagram.com/' + encodeURIComponent(r.instagram.replace(/^@/, ''));
              ig.target = '_blank'; ig.rel = 'noopener noreferrer';
              ig.appendChild(icon(ICON_IG)); ig.appendChild(document.createTextNode(' ' + r.instagram));
              kontak.appendChild(el('p', '', '')); kontak.lastChild.appendChild(ig);
            }
            box.appendChild(kontak);
          }
        })
        .catch(function () { box.textContent = ''; box.appendChild(el('div', 'fd-box', 'Gagal memuat data forum. Coba lagi nanti.')); });
    })();
