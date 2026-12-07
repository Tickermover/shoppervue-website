// www.shoppervue.com serves the ShopperVue shop from /sv.
// Every other host (localseoplus.com) gets the normal site.
const SHOP_HOST = /(^|\.)shoppervue\.com$/i;
const KEEP = new Set(['/googled8c53f815bf39241.html', '/googled8c53f815bf39241']);

export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  const p = url.pathname;

  if (!SHOP_HOST.test(url.hostname)) {
    if (p === '/sv' || p.startsWith('/sv/') || p === '/shop' || p.startsWith('/shop/')) {
      return Response.redirect('https://www.shoppervue.com/', 301);
    }
    return next();
  }

  if (url.hostname !== 'www.shoppervue.com') {
    return Response.redirect('https://www.shoppervue.com' + p + url.search, 301);
  }
  if (KEEP.has(p)) return next();
  if (p === '/index.html' || p === '/index') return Response.redirect('https://www.shoppervue.com/', 301);
  if (p.endsWith('.html')) return Response.redirect('https://www.shoppervue.com' + p.slice(0, -5), 301);

  const target = new URL('/sv' + p, url);
  const r = await env.ASSETS.fetch(new Request(target, request));
  if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.get('location')) {
    const loc = r.headers.get('location');
    const clean = loc.replace(/^(https?:\/\/[^/]+)?\/sv(?=\/|$)/, '') || '/';
    return Response.redirect('https://www.shoppervue.com' + clean, 301);
  }
  if (r.status === 404) {
    const nf = await env.ASSETS.fetch(new Request(new URL('/sv/404', url)));
    return new Response(nf.body, { status: 404, headers: nf.headers });
  }
  return new Response(r.body, { status: r.status, headers: r.headers });
}
