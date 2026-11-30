// Fallback untuk berita baru yang belum ada di build statis. Yang statis tetap dilayani lebih dulu.
const SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A';
const SITE = 'https://perpaksinas.web.id';
// Header keamanan disalin dari _headers, karena _headers tidak berlaku untuk respons Function.
const SEC = { 'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https://scxflkmpaxnxnuqfvxtg.supabase.co; connect-src 'self' https://scxflkmpaxnxnuqfvxtg.supabase.co; frame-src https://docs.google.com https://paksiapijabar.id; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'", 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN', 'strict-transport-security': 'max-age=31536000; includeSubDomains' };
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tanggal = (iso) => { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`; };
const foto = (u) => (/^(https?:)?\/\//.test(u) || u.startsWith('/') ? u : '/' + u);
const ringkas = (t) => { const x = String(t || '').replace(/\s+/g, ' ').trim(); return x.length <= 155 ? x : x.slice(0, 155).replace(/\s+\S*$/, '') + '…'; };

function render(b, tpl) {
  const forum = b.forums && b.forums.nama;
  const parts = ['<article class="detail">', `<div class="meta">${esc([forum, tanggal(b.published_at)].filter(Boolean).join(' · '))}</div>`];
  if (b.gambar_url) parts.push(`<img src="${esc(foto(b.gambar_url))}" alt="">`);
  for (const para of String(b.isi || b.ringkasan || '').split(/\n\n+/)) if (para.trim()) parts.push(`<p class="body">${esc(para.trim())}</p>`);
  if (/^https:\/\//i.test(b.sumber_url || '')) parts.push(`<a class="btn-src" href="${esc(b.sumber_url)}" target="_blank" rel="noopener noreferrer">Baca berita asli${b.sumber_nama ? ' di ' + esc(b.sumber_nama) : ''} →</a>`);
  parts.push('<a class="back" href="/berita">← Semua berita</a></article>');
  let h = tpl.replace(/<title>[^<]*<\/title>/, `<title>${esc(b.judul)} | PERPAKSINAS</title>`);
  h = h.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(ringkas(b.ringkasan || b.isi))}">`);
  h = h.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/berita/${encodeURIComponent(b.slug)}">`);
  h = h.replace(/(<h1 id="page-title">)[^<]*(<\/h1>)/, (_, a, c) => a + esc(b.judul) + c);
  h = h.replace('<nav class="kat-tabs"', '<nav class="kat-tabs" hidden').replace('<div id="timeline"></div>', '<div id="timeline" hidden></div>');
  return h.replace(/(<div id="content">)[\s\S]*?<\/noscript><\/div>/, (_, a) => a + parts.join('') + '</div>');
}

export async function onRequest(context) {
  const { params, request, env, next } = context;
  const statis = await next();
  if (statis.status !== 404) return statis;
  const url = `${SUPABASE_URL}/rest/v1/berita?select=judul,slug,ringkasan,isi,published_at,sumber_nama,sumber_url,gambar_url,forums(nama)&status=eq.terbit&slug=eq.${encodeURIComponent(params.slug)}&limit=1`;
  const res = await fetch(url, { headers: { apikey: SUPABASE_KEY } });
  const rows = res.ok ? await res.json() : [];
  if (!rows.length) {
    const p = await env.ASSETS.fetch(new URL('/404.html', request.url));
    return new Response(p.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', ...SEC } });
  }
  const tpl = await (await env.ASSETS.fetch(new URL('/berita.html', request.url))).text();
  return new Response(render(rows[0], tpl), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', ...SEC } });
}
