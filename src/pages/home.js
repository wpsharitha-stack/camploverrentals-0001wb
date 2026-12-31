import { listProducts } from '../services/catalog.js';
import { whatsappLink, esc } from '../layout.js';
import { SITE } from '../data/site.js';
import { listTestimonials, listCategories, listFaqs, listDestinations } from '../services/catalog.js';
import { jsonLd, businessData } from '../seo.js';
import { SLIDES } from '../data/slides.js';
import { categoryIcons, CHAT, HELP } from '../icons.js';
import { faqPanel } from '../faq.js';
import { productCard } from './equipment.js';

async function categoryCards(db) {
  const list = await listCategories(db);
  const icons = categoryIcons(list);
  return list.map((c, i) => `<li class="card"><a href="/equipment/${c.slug}">${icons[i]}<span>${esc(c.name)}</span></a></li>`).join('');
}

const stars = (n) => `<p class="stars"><span aria-hidden="true">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span><span class="sr-only">${n} out of 5 stars</span></p>`;

async function reviews(db) {
  const list = await listTestimonials(db);
  return list.length
    ? `<ul class="grid">${list.map((t) => `<li class="card">${t.rating ? stars(t.rating) : ''}<p>${esc(t.body)}</p><h3>${esc(t.name)}</h3><p class="review__meta">${esc([t.equipment, t.date].filter(Boolean).join(' · '))}</p></li>`).join('')}</ul>`
    : '<p>Reviews from our renters will appear here after their trips.</p>';
}

// Only the first picture loads at once; the others load as they are reached.
function slider() {
  const slides = SLIDES.map((alt, i) => {
    const file = `/assets/images/hero/${String(i + 1).padStart(2, '0')}`;
    return `<li><img src="${file}-800.webp" srcset="${file}-800.webp 800w, ${file}-1600.webp 1600w" sizes="(min-width: 64rem) 60vw, 100vw"
      width="1600" height="900" alt="${esc(alt)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></li>`;
  }).join('');
  return `<div class="slider" data-slider role="group" aria-roledescription="carousel" aria-label="Rental equipment photos">
    <ul class="slider__track" tabindex="0">${slides}</ul>
    <div class="slider__dots">${SLIDES.map((_, i) => `<button type="button" data-slide="${i}" aria-label="Show photo ${i + 1} of ${SLIDES.length}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>
  </div>
  <script type="module" src="/assets/js/slider.js"></script>`;
}

export const home = async (_slug, env, origin) => ({
  data: jsonLd(businessData(origin)),
  title: 'Camping Equipment Rental Sri Lanka',
  description: 'Rent tents, sleeping bags, camping chairs, cooking gear and more in Sri Lanka.',
  body: `
    <section class="hero">
      <div class="container hero__grid">
        <div class="hero__text">
        <h1>${SITE.heroTitle ? esc(SITE.heroTitle) : 'Explore More.<br>Carry Less.'}</h1>
        <p class="lead">${esc(SITE.heroText || 'Rent tents, sleeping bags and outdoor gear for your next Sri Lankan adventure, without buying and storing it all.')}</p>
        <p class="hero__actions">
          <a class="btn btn--primary" href="/equipment">Explore Equipment</a>
          <a class="btn btn--ghost" href="/destinations">Plan Your Adventure</a>
        </p>
        </div>
        ${slider()}
      </div>
    </section>

    <section class="section" id="equipment">
      <div class="container">
        <h2>Equipment categories</h2>
        <p class="lead">Choose a category to see the equipment.</p>
        <ul class="grid grid--compact grid--categories">${await categoryCards(env.DB)}</ul>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container">
        <h2>Popular rental equipment</h2>
        <ul class="grid grid--products">${(await listProducts(env.DB)).slice(0, 4).map(productCard).join('')}</ul>
      </div>
    </section>

    <section class="section" id="how">
      <div class="container">
        <h2>How it works</h2>
        <ol class="grid">
          <li class="card"><h3>1. Choose</h3><p>Pick your equipment and rental dates.</p></li>
          <li class="card"><h3>2. Request</h3><p>Send a booking request. It is not confirmed yet.</p></li>
          <li class="card"><h3>3. Confirm</h3><p>We check availability and confirm with you.</p></li>
          <li class="card"><h3>4. Enjoy and return</h3><p>Collect your gear, camp, and bring it back on the return date.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--dark">
      <div class="container">
        <h2>Why choose us?</h2>
        <ul class="grid">
          <li class="card"><h3>No big purchases</h3><p>Pay only for the days you need the gear.</p></li>
          <li class="card"><h3>Travel light</h3><p>Useful for visitors who cannot fly with camping gear.</p></li>
          <li class="card"><h3>One place</h3><p>Shelter, sleep, cooking and light in a single request.</p></li>
        </ul>
      </div>
    </section>

    <section class="section" id="destinations">
      <div class="container">
        <h2>Outdoor destinations</h2>
        <p class="lead">Ideas for your trip. We rent equipment only, not tours, transport or accommodation. Check local camping rules and permits before you go.</p>
        <ul class="grid">${(await listDestinations(env.DB)).slice(0, 6).map((d) => `<li class="card"><h3><a href="/destinations/${d.slug}">${esc(d.name)}</a></h3><p>${esc(d.text)}</p></li>`).join('')}</ul>
        <p class="section__action"><a class="btn btn--primary" href="/destinations">All destinations and map</a></p>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container">
        <h2>Customer reviews</h2>
        ${await reviews(env.DB)}
        <p class="section__action"><a class="btn btn--primary" href="/contact#review">Write a review</a></p>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container">
        <h2>Questions</h2>
        ${faqPanel((await listFaqs(env.DB)).slice(0, 4), ' faq--short')}
        <div class="faq-actions">
          <a class="btn btn--primary" href="/faq">${HELP}<span>All Questions</span></a>
          ${whatsappLink('Hi, I have a question about renting.', 'Ask WhatsApp', 'btn btn--whatsapp', CHAT)}
        </div>
      </div>
    </section>
  `,
});
