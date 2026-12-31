// Worker entry point. Files in /public are served first; every other URL comes here.
import { layout } from './layout.js';
import { robots, sitemap, siteOrigin } from './seo.js';
import { requireAdmin } from './middleware/auth.js';
import { api } from './routes/api.js';
import { adminPage, loginPage } from './pages/admin.js';
import { book } from './pages/book.js';
import { releaseExpiredHolds } from './services/booking.js';
import { purgeDocuments } from './services/documents.js';
import { serveImage } from './admin/images.js';
import { loadSettings } from './services/settings.js';
import { home } from './pages/home.js';
import { catalog, product } from './pages/equipment.js';
import { packages, destinations, destination, about, contact, faq, legal } from './pages/info.js';

const ROUTES = [
  [/^\/$/, home],
  [/^\/book$/, book],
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
  'Strict-Transport-Security': 'max-age=31536000',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'self'; frame-src https://www.google.com; frame-ancestors 'none'; object-src 'none'; form-action 'self'",
};

const notFound = () => ({
  title: 'Page not found',
  description: 'Page not found.',
  noindex: true,
  body: '<section class="section"><div class="container"><h1>Page not found</h1><p>This trail does not lead anywhere.</p><p><a class="btn btn--primary" href="/">Back to home</a></p></div></section>',
});

const serverError = () => ({
  title: 'Temporary problem',
  description: 'Temporary problem.',
  noindex: true,
  body: '<section class="section"><div class="container"><h1>Something went wrong</h1><p>Please try again shortly.</p></div></section>',
});

function render(origin, path, view, status = 200) {
  return new Response(layout({ origin, path, ...view }), { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY } });
}

const redirect = (url, path) => new Response(null, { status: 302, headers: { Location: new URL(path, url).href, 'Cache-Control': 'no-store' } });

export default {
  // Runs on the cron schedule in wrangler.toml.
  async scheduled(_event, env) {
    await releaseExpiredHolds(env.DB);
    await purgeDocuments(env);
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    let path = url.pathname;

    if (path.startsWith('/api/')) {
      try {
        return await api(request, env);
      } catch (error) {
        console.error(error);
        return Response.json({ error: 'Something went wrong' }, { status: 500 });
      }
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    if (path.length > 1 && path.endsWith('/')) {
      url.pathname = path.replace(/\/+$/, '') || '/';
      return Response.redirect(url, 301);
    }

    const image = path.match(/^\/images\/(products\/\d+\/[a-f0-9-]+\.(?:jpg|png|webp))$/);
    if (image) return serveImage(env, image[1]);

    try {
      await loadSettings(env.DB);
      const origin = siteOrigin(url, env);
      if (path === '/robots.txt') return robots(origin);
      if (path === '/sitemap.xml') return await sitemap(origin, env);
      // The admin page itself is protected too, not only its data.
      if (path === '/admin' || path === '/admin/login') {
        const signedIn = await requireAdmin(request, env);
        if (path === '/admin' && !signedIn) return redirect(url, '/admin/login');
        if (path === '/admin/login' && signedIn) return redirect(url, '/admin');
        return new Response(path === '/admin' ? adminPage() : loginPage(), {
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY },
        });
      }
      for (const [pattern, page] of ROUTES) {
        const match = path.match(pattern);
        if (!match) continue;
        const view = await page(match[1], env, origin);
        if (view) return render(origin, path, view);
        break;
      }
    } catch (error) {
      console.error(error);
      return render(url.origin, path, serverError(), 500);
    }
    return render(url.origin, path, notFound(), 404);
  },
};
