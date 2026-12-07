// Serves the ShopperVue eBay shop page on shoppervue.com.
// All other hosts (localseoplus.com) get the normal site.
const SHOP_HOST = /(^|\.)shoppervue\.com$/i;
const KEEP = new Set(['/googled8c53f815bf39241.html', '/googled8c53f815bf39241']);
const ICONS = {
  '/favicon.ico': '/shop/favicon.svg',
  '/favicon.svg': '/shop/favicon.svg',
  '/apple-touch-icon.png': '/shop/apple-touch-icon.png',
};

export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  const p = url.pathname;

  if (!SHOP_HOST.test(url.hostname)) {
    // Keep the shop page off localseoplus.com
    if (p === '/shop' || p.startsWith('/shop/')) {
      return Response.redirect('https://www.shoppervue.com/', 301);
    }
    return next();
  }

  if (url.hostname !== 'www.shoppervue.com') {
    return Response.redirect('https://www.shoppervue.com' + p + url.search, 301);
  }
  if (KEEP.has(p) || p.startsWith('/shop/img/') || p === '/shop/favicon.svg' || p === '/shop/apple-touch-icon.png') {
    return next();
  }
  if (ICONS[p]) return env.ASSETS.fetch(new URL(ICONS[p], url));
  if (p === '/robots.txt') {
    return new Response('User-agent: *\nAllow: /\nSitemap: https://www.shoppervue.com/sitemap.xml\n', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  if (p === '/sitemap.xml') {
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.shoppervue.com/</loc></url></urlset>\n',
      { headers: { 'content-type': 'application/xml; charset=utf-8' } }
    );
  }
  if (p === '/') {
    const r = await env.ASSETS.fetch(new URL('/shop/', url));
    return new Response(r.body, { status: r.status, headers: r.headers });
  }
  return Response.redirect('https://www.shoppervue.com/', 301);
}
