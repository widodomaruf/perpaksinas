    (function () {
      var fotoUrl = function (u) { return /^(https?:)?\/\//.test(u) || u.charAt(0) === '/' ? u : '/' + u; };
      var SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co';
      var SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A';
      var list = document.getElementById('news-list');
      var url = SUPABASE_URL + '/rest/v1/berita?select=judul,slug,ringkasan,published_at,sumber_nama,sumber_url,gambar_url,forums(nama)&status=eq.terbit&order=published_at.desc';
      fetch(url, { headers: { 'apikey': SUPABASE_KEY } })
        .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then(function (rows) {
          list.textContent = '';
          if (!rows.length) { list.innerHTML = '<div class="meta">Belum ada berita.</div>'; return; }
          rows.forEach(function (b) {
            var link = document.createElement('a');
            link.className = 'news-item';
            link.href = '/berita/' + encodeURIComponent(b.slug);
            var card = document.createElement('article');
            card.className = 'news-card';
            if (b.gambar_url) {
              var img = document.createElement('img');
              img.src = fotoUrl(b.gambar_url); img.alt = ''; img.loading = 'lazy';
              card.appendChild(img);
            }
            var meta = document.createElement('div');
            meta.className = 'meta';
            var tgl = b.published_at ? new Date(b.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
            meta.textContent = [b.forums && b.forums.nama, tgl].filter(Boolean).join(' · ');
            card.appendChild(meta);
            var h = document.createElement('h3'); h.textContent = b.judul; card.appendChild(h);
            var p = document.createElement('p'); p.textContent = b.ringkasan || ''; card.appendChild(p);
            link.appendChild(card);
            list.appendChild(link);
          });
          var cards = list.querySelectorAll('.news-card');
          var idx = 0, timer = null, paused = false;
          var goTo = function (i) {
            if (!cards.length) return;
            idx = (i + cards.length) % cards.length;
            list.scrollTo({ left: cards[idx].offsetLeft - list.offsetLeft, behavior: 'smooth' });
          };
          var stopAuto = function () { if (timer) clearInterval(timer); timer = null; };
          var startAuto = function () { stopAuto(); timer = setInterval(function () { if (!paused) goTo(idx + 1); }, 5000); };
          document.getElementById('news-prev').onclick = function () { goTo(idx - 1); startAuto(); };
          document.getElementById('news-next').onclick = function () { goTo(idx + 1); startAuto(); };
          list.addEventListener('mouseenter', function () { paused = true; });
          list.addEventListener('mouseleave', function () { paused = false; });
          list.addEventListener('touchstart', function () { paused = true; }, { passive: true });
          list.addEventListener('touchend', function () { paused = false; }, { passive: true });
          if (cards.length > 1) startAuto();
        })
        .catch(function () {
          list.textContent = '';
          var d = document.createElement('div'); d.className = 'meta';
          d.textContent = 'Berita belum bisa dimuat. Coba lagi beberapa saat lagi.';
          list.appendChild(d);
        });
    })();
