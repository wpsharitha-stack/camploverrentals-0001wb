import { listCategories, listProducts, getProduct } from '../services/catalog.js';
import { SITE } from '../data/site.js';
import { jsonLd, productData } from '../seo.js';
import { esc, lkr, breadcrumbs, whatsappLink } from '../layout.js';
import { LEGAL } from '../data/content.js';

const IMG = '/assets/images/placeholder.svg';

const price = (p) => `${p.compare ? `<s><span class="sr-only">Was </span>${lkr(p.compare)}</s> ` : ''}<span class="price__now">${lkr(p.daily)}</span> <small>/ day</small>`;

const WHEN = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Colombo' });
// The text is complete without JavaScript; main.js turns it into a live countdown.
const offer = (p) => p.offerLeft > 0
  ? `<p class="offer" data-left="${p.offerLeft}"><strong>Limited time offer</strong> <span data-countdown>ends ${WHEN.format(new Date(`${p.offerEnds}:00+05:30`))}</span></p>`
  : '';

// The owner's Rental Agreement points, used when a product has no text of its own.
const STANDARD = ['Identification & Deposit', 'Rental Period', 'Late Returns', 'Proper Use & Care', 'Cleaning', 'Condition Check'];
const conditions = (p) => p.conditions
  ? `<p class="pre">${esc(p.conditions)}</p>`
  : `<ul>${LEGAL['rental-agreement'].sections.filter(([h]) => STANDARD.includes(h)).map(([h, text]) => `<li><strong>${esc(h)}:</strong> ${esc(text)}</li>`).join('')}</ul>`;

const photo = (image, name, extra = '') => image
  ? `<img src="/images/${esc(image.key)}" width="${image.w ?? 800}" height="${image.h ?? 600}" alt="${esc(image.alt || name)}" ${extra}>`
  : `<img src="${IMG}" width="800" height="600" alt="${esc(name)} (photo coming soon)" ${extra}>`;

export const productCard = (p) => `<li class="card card--product">
  <div class="card__media">${photo(p.images[0], p.name, 'loading="lazy"')}<span class="card__badge">${esc(p.categoryName)}</span></div>
  <div class="card__body">
    <h3><a class="card__link" href="/product/${p.slug}">${esc(p.name)}</a></h3>
    <p class="card__summary">${esc(p.summary)}</p>
    ${offer(p)}
    <p class="price card__price"><span class="card__was">${p.compare ? `<s><span class="sr-only">Was </span>${lkr(p.compare)}</s>` : ''}</span><span><span class="price__now">${lkr(p.daily)}</span> <small>/ day</small></span></p>
    <a class="card__terms" href="/product/${p.slug}#conditions" aria-label="Rental conditions for ${esc(p.name)}">Rental conditions</a>
    <span class="card__cta" aria-hidden="true">View details →</span>
  </div>
</li>`;

export async function catalog(slug, env) {
  const categories = await listCategories(env.DB);
  const category = categories.find((c) => c.slug === slug);
  if (slug && !category) return null;
  const list = await listProducts(env.DB, slug ?? null);
  const name = category ? esc(category.name) : 'Camping Equipment';
  const chip = (href, label, active) => `<li><a href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a></li>`;
  return {
    title: `${category ? category.name : name} Rental Sri Lanka`,
    description: `${name} for rent in Sri Lanka from ${SITE.name}.`,
    body: `<section class="section"><div class="container">
      ${breadcrumbs(category ? [['/equipment', 'Equipment'], [`/equipment/${slug}`, category.name]] : [['/equipment', 'Equipment']])}
      <h1>${name}</h1>
      <ul class="chips chips--scroll">${chip('/equipment', 'All', !category)}${categories.map((c) => chip(`/equipment/${c.slug}`, esc(c.name), c.slug === slug)).join('')}</ul>
      <h2 class="sr-only">Equipment list</h2>
      ${list.length ? `<ul class="grid grid--products">${list.map(productCard).join('')}</ul>` : '<p>No equipment is listed in this category yet. <a href="/contact">Ask us about it</a>.</p>'}
    </div></section>`,
  };
}

export async function product(slug, env, origin) {
  const p = await getProduct(env.DB, slug);
  if (!p) return null;
  const related = (await listProducts(env.DB)).filter((x) => x.slug !== p.slug).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3);
  const book = `<a class="btn btn--primary" href="/book?product=${esc(p.slug)}">Book This Equipment</a>
    ${whatsappLink(`Hi, I have a question about: ${p.name}.`, 'Ask on WhatsApp', 'btn btn--ghost')}`;
  return {
    title: `${p.name} for Rent`,
    description: `${p.summary} Rent in Sri Lanka from ${SITE.name}.`,
    data: jsonLd(productData(p, origin)),
    ...(p.images[0] && { image: `/images/${p.images[0].key}` }),
    body: `<section class="section"><div class="container">
      ${breadcrumbs([['/equipment', 'Equipment'], [`/equipment/${p.category}`, p.categoryName], [`/product/${p.slug}`, p.name]])}
      <div class="split">
        <div class="gallery">${photo(p.images[0], p.name, 'class="photo"')}
          ${p.images.length > 1 ? `<div class="thumbs">${p.images.slice(1).map((i) => photo(i, p.name, 'loading="lazy"')).join('')}</div>` : ''}</div>
        <div>
          <h1>${esc(p.name)}</h1>
          <p>${esc(p.summary)}</p>
          <dl class="facts">
            <dt>Per day</dt><dd class="price">${price(p)}</dd>
            ${p.weekly ? `<dt>Per week</dt><dd>${lkr(p.weekly)}</dd>` : ''}
            <dt>Security deposit</dt><dd>${lkr(p.deposit)}</dd>
            <dt>Total quantity</dt><dd>${p.quantity}</dd>
            <dt>Availability</dt><dd>Confirmed by us for your dates</dd>
          </dl>
          ${offer(p)}
          <div class="product-actions">${book}</div>
          <p>A booking is confirmed only after we confirm it with you.</p>
        </div>
      </div>
      <h2>Specifications</h2>
      <dl class="facts">${Object.entries(p.specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <h2>Included</h2>
      <ul>${p.included.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      <section class="conditions" id="conditions" aria-labelledby="conditions-title">
        <h2 id="conditions-title">Rental Conditions</h2>
        ${conditions(p)}
        <p>See also the <a href="/legal/rental-agreement">Rental Agreement</a> and <a href="/legal/damage-policy">Damage and Loss Policy</a>.</p>
      </section>
      <h2>Customer reviews</h2>
      <p>No reviews yet.</p>
      <h2>Related equipment</h2>
      <ul class="grid grid--products">${related.map(productCard).join('')}</ul>
    </div></section>`,
  };
}
