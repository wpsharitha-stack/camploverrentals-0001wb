import { listCategories, listProducts, getProduct } from '../services/catalog.js';
import { SITE } from '../data/site.js';
import { esc, lkr, breadcrumbs, whatsappLink } from '../layout.js';

const IMG = '/assets/images/placeholder.svg';

export const productCard = (p) => `<li class="card card--product">
  <img src="${IMG}" width="800" height="600" alt="" loading="lazy">
  <h3><a href="/product/${p.slug}">${esc(p.name)}</a></h3>
  <p>${esc(p.summary)}</p>
  <p class="price">${lkr(p.daily)} / day</p>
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
      ${breadcrumbs(category ? [['/equipment', 'Equipment'], [`/equipment/${slug}`, name]] : [['/equipment', 'Equipment']])}
      <h1>${name}</h1>
      <ul class="chips">${chip('/equipment', 'All', !category)}${categories.map((c) => chip(`/equipment/${c.slug}`, esc(c.name), c.slug === slug)).join('')}</ul>
      ${list.length ? `<ul class="grid">${list.map(productCard).join('')}</ul>` : '<p>No equipment is listed in this category yet. <a href="/contact">Ask us about it</a>.</p>'}
    </div></section>`,
  };
}

export async function product(slug, env) {
  const p = await getProduct(env.DB, slug);
  if (!p) return null;
  const related = (await listProducts(env.DB)).filter((x) => x.slug !== p.slug).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3);
  const book = `<a class="btn btn--primary" href="/book?product=${esc(p.slug)}">Book This Equipment</a>
    ${whatsappLink(`Hi, I have a question about: ${p.name}.`, 'Ask on WhatsApp', 'btn btn--ghost')}`;
  return {
    title: `${p.name} for Rent`,
    description: `${p.summary} Rent in Sri Lanka from ${SITE.name}.`,
    body: `<section class="section"><div class="container">
      ${breadcrumbs([['/equipment', 'Equipment'], [`/equipment/${p.category}`, p.categoryName], [`/product/${p.slug}`, p.name]])}
      <div class="split">
        <img class="photo" src="${IMG}" width="800" height="600" alt="${esc(p.name)} (photo coming soon)">
        <div>
          <h1>${esc(p.name)}</h1>
          <p>${esc(p.summary)}</p>
          <dl class="facts">
            <dt>Per day</dt><dd>${lkr(p.daily)}</dd>
            ${p.weekly ? `<dt>Per week</dt><dd>${lkr(p.weekly)}</dd>` : ''}
            <dt>Security deposit</dt><dd>${lkr(p.deposit)}</dd>
            <dt>Total quantity</dt><dd>${p.quantity}</dd>
            <dt>Availability</dt><dd>Confirmed by us for your dates</dd>
          </dl>
          <p>${book}</p>
          <p>A booking is confirmed only after we confirm it with you.</p>
        </div>
      </div>
      <h2>Specifications</h2>
      <dl class="facts">${Object.entries(p.specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <h2>Included</h2>
      <ul>${p.included.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      <h2>Rental conditions</h2>
      <p>Return all items on the agreed date. See the <a href="/legal/rental-agreement">Rental Agreement</a> and <a href="/legal/damage-policy">Damage and Loss Policy</a>.</p>
      <h2>Customer reviews</h2>
      <p>No reviews yet.</p>
      <h2>Related equipment</h2>
      <ul class="grid">${related.map(productCard).join('')}</ul>
    </div></section>`,
  };
}
