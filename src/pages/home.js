import { listProducts } from '../services/catalog.js';
import { whatsappLink, esc } from '../layout.js';
import { SITE } from '../data/site.js';
import { listTestimonials } from '../services/catalog.js';
import { productCard } from './equipment.js';

async function reviews(db) {
  const list = await listTestimonials(db);
  return list.length
    ? `<ul class="grid">${list.map((t) => `<li class="card"><p>${esc(t.body)}</p><h3>${esc(t.name)}</h3></li>`).join('')}</ul>`
    : '<p>Reviews from our renters will appear here after their trips.</p>';
}

export const home = async (_slug, env) => ({
  title: 'Camping Equipment Rental Sri Lanka',
  description: 'Rent tents, sleeping bags, camping chairs, cooking gear and more in Sri Lanka.',
  body: `
    <section class="hero">
      <img class="hero__img" src="/assets/images/hero.svg" width="1600" height="900" alt="" fetchpriority="high">
      <div class="container">
        <h1>${SITE.heroTitle ? esc(SITE.heroTitle) : 'Explore More.<br>Carry Less.'}</h1>
        <p class="lead">${esc(SITE.heroText || 'Rent tents, sleeping bags and outdoor gear for your next Sri Lankan adventure, without buying and storing it all.')}</p>
        <p class="hero__actions">
          <a class="btn btn--primary" href="/equipment">Explore Equipment</a>
          <a class="btn btn--ghost" href="/destinations">Plan Your Adventure</a>
        </p>
      </div>
    </section>

    <section class="section" id="equipment">
      <div class="container">
        <h2>Equipment categories</h2>
        <p class="lead">Choose a category to see the equipment.</p>
        <ul class="grid grid--compact">
          <li class="card"><a href="/equipment/camping-tents">Camping Tents</a></li>
          <li class="card"><a href="/equipment/sleeping-bags">Sleeping Bags</a></li>
          <li class="card"><a href="/equipment/sleeping-mats">Sleeping Mats</a></li>
          <li class="card"><a href="/equipment/camping-chairs">Camping Chairs</a></li>
          <li class="card"><a href="/equipment/camping-tables">Camping Tables</a></li>
          <li class="card"><a href="/equipment/cooking-equipment">Cooking Equipment</a></li>
          <li class="card"><a href="/equipment/gas-stoves">Portable Gas Stoves</a></li>
          <li class="card"><a href="/equipment/camping-lights">Camping Lights</a></li>
          <li class="card"><a href="/equipment/lanterns">Lanterns</a></li>
          <li class="card"><a href="/equipment/backpacks">Backpacks</a></li>
          <li class="card"><a href="/equipment/hiking-equipment">Hiking Equipment</a></li>
          <li class="card"><a href="/equipment/power-stations">Power Stations</a></li>
          <li class="card"><a href="/equipment/outdoor-accessories">Outdoor Accessories</a></li>
          <li class="card"><a href="/equipment/camping-bundles">Camping Bundles</a></li>
        </ul>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container">
        <h2>Popular rental equipment</h2>
        <ul class="grid">${(await listProducts(env.DB)).slice(0, 3).map(productCard).join('')}</ul>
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
        <h2>Why choose Camp Love?</h2>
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
        <ul class="grid">
          <li class="card"><h3>Ella</h3><p>Hill-country views and popular hikes.</p></li>
          <li class="card"><h3>Knuckles Mountain Range</h3><p>Rugged trails and misty peaks.</p></li>
          <li class="card"><h3>Belihuloya</h3><p>Streams and green valleys.</p></li>
        </ul>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container">
        <h2>Customer reviews</h2>
        ${await reviews(env.DB)}
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container">
        <h2>Questions</h2>
        <details><summary>How do rentals work?</summary><p>You choose equipment and dates, send a request, and we confirm availability.</p></details>
        <details><summary>Is a deposit required?</summary><p>A refundable security deposit may apply. The amount will be shown before you book.</p></details>
        <details><summary>Is delivery available?</summary><p>Pickup and delivery options will be published with the catalogue.</p></details>
        <details><summary>When is my booking confirmed?</summary><p>Only after we confirm it with you.</p></details>
        <p><a class="btn btn--primary" href="/faq">All questions</a></p>
        <p>${whatsappLink('Hi, I have a question about renting.')}</p>
      </div>
    </section>
  `,
});
