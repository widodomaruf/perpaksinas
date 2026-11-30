// Fallback untuk forum yang belum ada di build statis. Yang statis tetap dilayani lebih dulu.
const SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A';
const SITE = 'https://perpaksinas.web.id';
// Header keamanan disalin dari _headers, karena _headers tidak berlaku untuk respons Function.
const SEC = { 'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https://scxflkmpaxnxnuqfvxtg.supabase.co; connect-src 'self' https://scxflkmpaxnxnuqfvxtg.supabase.co; frame-src https://docs.google.com https://paksiapijabar.id; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'", 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN', 'strict-transport-security': 'max-age=31536000; includeSubDomains' };
const LABEL = { provinsi: 'Forum provinsi', kl: 'Kementerian, lembaga & BUMN', komunitas: 'Komunitas', lainnya: 'Lainnya', kabupaten_kota: 'Kabupaten/Kota', profesi: 'Profesi', bumn: 'BUMN' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const foto = (u) => (/^(https?:)?\/\//.test(u) || u.startsWith('/') ? u : '/' + u);

function render(r, tpl) {
  const logo = r.logo_path ? foto(r.logo_path) + '?v=2' : '/assets/logo-icon-256.webp';
  const parts = [
    `<div class="fd-head"><div class="forum-logo"><img src="${esc(logo)}" alt="Logo ${esc(r.nama)}"></div><div>`,
    `<div class="tag">${esc(LABEL[r.kategori] || r.kategori || '')}</div>`,
    `<h1>${esc(r.nama)}</h1>`,
  ];
  if (r.nama_lengkap) parts.push(`<p class="lengkap">${esc(r.nama_lengkap)}</p>`);
  if (r.wilayah) parts.push(`<p>${esc(r.wilayah)}</p>`);
  if (r.ketua) parts.push(`<p class="ketua">Ketua: ${esc(r.ketua)}</p>`);
  parts.push('</div></div><div class="fd-box"><h2>Tentang forum</h2><p>Halaman ini belum diisi oleh pengurus forum.</p></div>');
  const desc = `Profil ${r.nama}${r.wilayah ? ', ' + r.wilayah : ''}, anggota PERPAKSINAS: wilayah, ketua, dan kontak.`;
  let h = tpl.replace(/<title>[^<]*<\/title>/, `<title>${esc(r.nama)} | PERPAKSINAS</title>`);
  h = h.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  h = h.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/forum-detail/${encodeURIComponent(r.slug)}">`);
  return h.replace(/(<div id="detail">)[\s\S]*?<\/noscript><\/div>/, (_, a) => a + parts.join('') + '</div>');
}

export async function onRequest(context) {
  const { params, request, env, next } = context;
  const statis = await next();
  if (statis.status !== 404) return statis;
  const url = `${SUPABASE_URL}/rest/v1/forums?select=slug,nama,nama_lengkap,wilayah,kategori,ketua,logo_path&slug=eq.${encodeURIComponent(params.slug)}&limit=1`;
  const res = await fetch(url, { headers: { apikey: SUPABASE_KEY } });
  const rows = res.ok ? await res.json() : [];
  if (!rows.length) {
    const p = await env.ASSETS.fetch(new URL('/404.html', request.url));
    return new Response(p.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', ...SEC } });
  }
  const tpl = await (await env.ASSETS.fetch(new URL('/forum-detail.html', request.url))).text();
  return new Response(render(rows[0], tpl), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', ...SEC } });
}
