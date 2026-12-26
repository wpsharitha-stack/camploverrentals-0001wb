// Worker entry point. Files in /public are served first; every other URL comes here.
import { layout } from './layout.js';
import { home } from './pages/home.js';
import { catalog, product } from './pages/equipment.js';
import { packages, destinations, destination, about, contact, faq, legal } from './pages/info.js';

const ROUTES = [
  [/^\/$/, home],
  [/^\/equipment(?:\/([a-z0-9-]+))?$/, catalog],
  [/^\/product\/([a-z0-9-]+)$/, product],
  [/^\/packages$/, packages],
  [/^\/destinations$/, destinations],
  [/^\/destinations\/([a-z0-9-]+)$/, destination],
  [/^\/about$/, about],
  [/^\/contact$/, contact],
  [/^\/faq$/, faq],
  [/^\/legal\/([a-z0-9-]+)$/, legal],
];

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'self'; frame-ancestors 'none'",
};

const notFound = () => ({
  title: 'Page not found',
  description: 'Page not found.',
  noindex: true,
  body: '<section class="section"><div class="container"><h1>Page not found</h1><p>This trail does not lead anywhere.</p><p><a class="btn btn--primary" href="/">Back to home</a></p></div></section>',
});

function render(path, view, status = 200) {
  return new Response(layout({ path, ...view }), { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY } });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = url.pathname;

    if (path === '/api/health') return Response.json({ ok: true, service: 'camploverentals' });
    if (path.startsWith('/api/')) return Response.json({ error: 'Not found' }, { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    if (path.length > 1 && path.endsWith('/')) {
      url.pathname = path.replace(/\/+$/, '') || '/';
      return Response.redirect(url, 301);
    }

    for (const [pattern, page] of ROUTES) {
      const match = path.match(pattern);
      if (!match) continue;
      const view = page(match[1]);
      if (view) return render(path, view);
      break;
    }
    return render(path, notFound(), 404);
  },
};
