import { CATEGORIES, PACKAGES, PRODUCTS } from '../data/catalog.js';
import { DESTINATIONS, FAQS, LEGAL } from '../data/content.js';
import { SITE } from '../data/site.js';
import { esc, lkr, breadcrumbs, whatsappLink } from '../layout.js';

const page = (crumbs, title, description, inner) => ({
  title,
  description,
  body: `<section class="section"><div class="container">${breadcrumbs(crumbs)}<h1>${esc(title)}</h1>${inner}</div></section>`,
});

export function packages() {
  const cards = PACKAGES.map((pack) => {
    const lines = pack.items.map(([slug, qty]) => ({ product: PRODUCTS.find((p) => p.slug === slug), qty }));
    const full = lines.reduce((sum, l) => sum + l.product.daily * l.qty, 0);
    const price = Math.round(full * (100 - pack.discount) / 100);
    return `<li class="card"><span class="tag">${pack.discount}% package saving</span><h2>${pack.name}</h2><p>${pack.summary}</p>
      <ul>${lines.map((l) => `<li>${l.qty} × <a href="/product/${l.product.slug}">${l.product.name}</a></li>`).join('')}</ul>
      <p class="price">${lkr(price)} / day <s>${lkr(full)}</s></p>
      ${whatsappLink(`Hi, I would like to ask about the ${pack.name}.`) || '<a class="btn btn--primary" href="/contact">Ask about this package</a>'}</li>`;
  }).join('');
  return page([['/packages', 'Packages']], 'Rental Packages', 'Camping equipment packages for solo travellers, couples, families and hikers.', `<ul class="grid">${cards}</ul>`);
}

const NOTE = '<p>We rent equipment only. We do not provide tours, transport, guides or accommodation. Camping is restricted in many parks and forest reserves, so check the rules and permits with the relevant authority before you go.</p>';

export const destinations = () => page([['/destinations', 'Destinations']], 'Outdoor Destinations', 'Outdoor places in Sri Lanka and the equipment to consider.',
  `${NOTE}<ul class="grid">${DESTINATIONS.map((d) => `<li class="card"><h2><a href="/destinations/${d.slug}">${d.name}</a></h2><p>${d.text}</p></li>`).join('')}</ul>`);

export function destination(slug) {
  const d = DESTINATIONS.find((x) => x.slug === slug);
  if (!d) return null;
  return page([['/destinations', 'Destinations'], [`/destinations/${slug}`, d.name]], d.name, d.text,
    `<p><strong>Location:</strong> ${d.location}</p><p>${d.text}</p>
    <h2>Camping tips</h2><ul><li>Check the weather before you leave.</li><li>Tell someone your route and return time.</li><li>Carry drinking water and take all rubbish back with you.</li></ul>
    <h2>Equipment to consider</h2><ul class="chips">${d.gear.map((g) => `<li><a href="/equipment/${g}">${CATEGORIES.find((c) => c.slug === g).name}</a></li>`).join('')}</ul>${NOTE}`);
}

export const about = () => page([['/about', 'About']], 'About Us', `About ${SITE.name}.`,
  `<p class="lead">${SITE.name} exists to make the outdoors easier to reach: borrow the gear you need, enjoy the trip, and bring it back.</p>
  <p>This suits travellers who cannot carry camping gear, families trying camping for the first time, and groups planning an outing.</p>
  <p><a class="btn btn--primary" href="/equipment">Explore Equipment</a></p>`);

export function contact() {
  const rows = [
    SITE.phone && `<dt>Phone</dt><dd><a href="tel:${esc(SITE.phone)}">${esc(SITE.phone)}</a></dd>`,
    SITE.email && `<dt>Email</dt><dd><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></dd>`,
    SITE.address && `<dt>Location</dt><dd>${esc(SITE.address)}</dd>`,
    SITE.mapUrl && `<dt>Map</dt><dd><a href="${esc(SITE.mapUrl)}" target="_blank" rel="noopener">Open in Google Maps</a></dd>`,
  ].filter(Boolean).join('');
  const wa = whatsappLink('Hi, I have a question about renting.');
  return page([['/contact', 'Contact']], 'Contact Us', `Contact ${SITE.name}.`,
    `${rows ? `<dl class="facts">${rows}</dl>` : ''}${wa ? `<p>${wa}</p>` : ''}
    ${rows || wa ? '' : '<p>Our contact details will be published here soon.</p>'}`);
}

export const faq = () => page([['/faq', 'FAQ']], 'Frequently Asked Questions', 'Rental periods, deposits, returns, damage, cancellations, delivery and payment.',
  FAQS.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''));

export function legal(slug) {
  if (!Object.hasOwn(LEGAL, slug)) return null;
  const [title, sections] = LEGAL[slug];
  return page([[`/legal/${slug}`, title]], title, `${title} of ${SITE.name}.`,
    `<p><strong>Draft template. Not yet approved by the business owner.</strong></p>${sections.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}`);
}
