    (function () {
      var SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co';
      var SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A';
      var box = document.getElementById('forum-summary');
      var url = SUPABASE_URL + '/rest/v1/forums?select=slug,nama,wilayah,kategori&kategori=neq.perpaksinas&order=nama.asc';
      var LABEL = { provinsi: 'Forum provinsi', kl: 'Kementerian, lembaga & BUMN', komunitas: 'Komunitas' };
      var BOX_ICON = { total: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M21 19c0-2-1.5-3.5-4-3.5"/></svg>', provinsi: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>', kl: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M10 21v-4h4v4"/></svg>', komunitas: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>' };
      var COLORS = ['#002060', '#d50000', '#7d9bd1'];
      var REG = {};
      var setR = function (region, list) { list.forEach(function (w) { REG[w] = region; }); };
      setR('Sumatra', ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Sumatera Selatan', 'Bengkulu', 'Lampung', 'Riau', 'Kepulauan Riau', 'Bangka Belitung', 'Jambi']);
      setR('Jawa', ['DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Banten']);
      setR('Kalimantan', ['Kalimantan Selatan', 'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Timur', 'Kalimantan Utara']);
      setR('Sulawesi', ['Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan', 'Sulawesi Tenggara']);
      setR('Bali & Nusa Tenggara', ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur']);
      setR('Maluku', ['Maluku', 'Maluku Utara']);
      setR('Papua', ['Papua Barat Daya', 'Papua Barat', 'Papua', 'Papua Selatan', 'Papua Pegunungan', 'Papua Tengah']);
      var regionOf = function (r) { return REG[r.wilayah] || 'Nasional & K/L'; };
      var REGIONS = ['Sumatra', 'Jawa', 'Kalimantan', 'Sulawesi', 'Bali & Nusa Tenggara', 'Maluku', 'Papua', 'Nasional & K/L'];
      var rows = [];
      var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
      var icon = function (svg) { var w = document.createElement('span'); w.innerHTML = svg; return w.firstChild; };

      var renderSummary = function () {
        box.textContent = '';
        var count = {};
        rows.forEach(function (r) { count[r.kategori] = (count[r.kategori] || 0) + 1; });
        var items = [['total', 'Total forum dan komunitas', rows.length]].concat(
          ['provinsi', 'kl', 'komunitas'].map(function (k) { return [k, LABEL[k], count[k] || 0]; })
        );
        items.forEach(function (x) {
          var c = el('div', 'cat-box');
          var head = el('div', 'head'); head.appendChild(icon(BOX_ICON[x[0]])); head.appendChild(el('div', 'n', String(x[2])));
          c.appendChild(head); c.appendChild(el('div', 'd', x[1]));
          box.appendChild(c);
        });
      };

      var renderCharts = function () {
        if (!document.getElementById('donut')) return;
        var donut = document.getElementById('donut'), legend = document.getElementById('donut-legend'), bars = document.getElementById('bars');
        donut.textContent = ''; legend.textContent = ''; bars.textContent = '';
        var parts = [['provinsi', 'Forum provinsi'], ['kl', 'Kementerian, lembaga & BUMN'], ['komunitas', 'Komunitas']].map(function (p) {
          return { label: p[1], n: rows.filter(function (r) { return r.kategori === p[0]; }).length };
        });
        var total = parts.reduce(function (a, p) { return a + p.n; }, 0) || 1;
        var C = 2 * Math.PI * 50, off = 0, segs = '';
        parts.forEach(function (p, i) {
          var len = C * p.n / total;
          segs += '<circle cx="60" cy="60" r="50" fill="none" stroke="' + COLORS[i] + '" stroke-width="18" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '"/>';
          off += len;
        });
        donut.innerHTML = '<svg viewBox="0 0 120 120" role="img" aria-label="Diagram kategori forum"><g transform="rotate(-90 60 60)">' + segs + '</g>'
          + '<text x="60" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#002060">' + rows.length + '</text>'
          + '<text x="60" y="76" text-anchor="middle" font-size="9" fill="#5b6474">forum</text></svg>';
        parts.forEach(function (p, i) {
          var d = el('div'); var sw = el('span', 'sw'); sw.style.background = COLORS[i];
          d.appendChild(sw); d.appendChild(document.createTextNode(p.label + ': ' + p.n)); legend.appendChild(d);
        });
        var counts = {}; REGIONS.forEach(function (g) { counts[g] = 0; });
        rows.forEach(function (r) { counts[regionOf(r)]++; });
        var max = Math.max.apply(null, REGIONS.map(function (g) { return counts[g]; })) || 1;
        REGIONS.forEach(function (g) {
          var row = el('div', 'bar-row'); row.appendChild(el('div', '', g));
          var track = el('div', 'bar-track'); var fill = el('div', 'bar-fill'); fill.style.width = (counts[g] / max * 100) + '%';
          track.appendChild(fill); row.appendChild(track); row.appendChild(el('div', 'bar-n', String(counts[g])));
          bars.appendChild(row);
        });
      };

      fetch(url, { headers: { 'apikey': SUPABASE_KEY } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (data) { rows = data; renderSummary(); renderCharts(); })
        .catch(function () {
          box.textContent = 'Ringkasan forum belum bisa dimuat.';
        });
    })();
