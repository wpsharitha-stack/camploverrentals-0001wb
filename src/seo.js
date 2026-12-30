// Search engines: sitemap, robots.txt and structured data.
import { SITE } from './data/site.js';
import { listCategories, listProducts, listDestinations } from './services/catalog.js';

// Until you own a domain the address is taken from the request. Later, SITE_URL in wrangler.toml fixes it.
export const siteOrigin = (url, env) => (env.SITE_URL || url.origin).replace(/\/+$/, '');

const xml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function robots(origin) {
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /admin'];
  if (!SITE.preview) lines.push(`Sitemap: ${origin}/sitemap.xml`);
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

export async function sitemap(origin, env) {
  // A preview site with demo data must not be listed.
  if (SITE.preview) return new Response('Not found', { status: 404 });
  const [categories, products, destinations] = await Promise.all([listCategories(env.DB), listProducts(env.DB), listDestinations(env.DB)]);
  const used = new Set(products.map((p) => p.category));
  const paths = ['/', '/equipment', '/packages', '/book', '/destinations', '/about', '/contact', '/faq',
    ...categories.filter((c) => used.has(c.slug)).map((c) => `/equipment/${c.slug}`),
    ...products.map((p) => `/product/${p.slug}`),
    ...destinations.map((d) => `/destinations/${d.slug}`)];
  const body = paths.map((path) => `<url><loc>${xml(origin + path)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

// "<" is escaped so that stored text can never close the script tag.
export const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

export const businessData = (origin) => ({
  '@type': 'Store',
  name: SITE.name,
  url: origin,
  image: `${origin}/assets/images/og.jpg`,
  ...(SITE.phone && { telephone: SITE.phone }),
  ...(SITE.email && { email: SITE.email }),
  ...(SITE.address && { address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressCountry: 'LK' } }),
});

export const productData = (p, origin) => ({
  '@type': 'Product',
  name: p.name,
  description: p.summary || p.name,
  ...(p.images.length && { image: p.images.map((i) => `${origin}/images/${i.key}`) }),
  offers: {
    '@type': 'Offer',
    url: `${origin}/product/${p.slug}`,
    businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
    priceSpecification: { '@type': 'UnitPriceSpecification', price: p.daily, priceCurrency: 'LKR', unitCode: 'DAY' },
  },
});

export const faqData = (faqs) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
});
