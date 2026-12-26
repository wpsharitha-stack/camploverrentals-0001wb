import { listProducts, listPackages } from '../services/catalog.js';
import { RULES, todayInColombo } from '../services/pricing.js';
import { esc, lkr, breadcrumbs } from '../layout.js';
import { SITE } from '../data/site.js';

export async function book(_slug, env) {
  const [products, packs] = await Promise.all([listProducts(env.DB), listPackages(env.DB)]);
  const today = todayInColombo();
  return {
    title: 'Book Equipment',
    description: 'Send a camping equipment rental request.',
    body: `<section class="section"><div class="container">
      ${breadcrumbs([['/book', 'Book']])}
      <h1>Book Equipment</h1>
      ${SITE.rentalRules ? `<p class="pre">${esc(SITE.rentalRules)}</p>` : ''}
      <p>This sends a request. It is confirmed only after we confirm it with you.</p>
      <form class="form" id="booking-form" data-whatsapp="${/^\d{10,15}$/.test(SITE.whatsapp) ? SITE.whatsapp : ''}">
        <label>Start date<input type="date" name="start" min="${today}" required></label>
        <label>Return date<input type="date" name="end" min="${today}" required></label>
        <label>Package (optional)<select name="package"><option value="">No package</option>
          ${packs.map((p) => `<option value="${esc(p.slug)}">${esc(p.name)} (${p.discount}% off)</option>`).join('')}</select></label>
        <fieldset><legend>Extra equipment</legend>
          ${products.map((p) => `<label class="row"><span>${esc(p.name)}<small>${lkr(p.daily)} / day</small></span>
            <input type="number" data-slug="${esc(p.slug)}" min="0" max="${Math.min(p.quantity, RULES.maxQuantity)}" value="0" inputmode="numeric"></label>`).join('')}
        </fieldset>
        <div class="card" id="quote" role="status">Choose dates and equipment to see the price.</div>
        <label>Your name<input name="name" required maxlength="80" autocomplete="name"></label>
        <label>Phone number<input name="phone" type="tel" required maxlength="20" autocomplete="tel"></label>
        <label>WhatsApp number (optional)<input name="whatsapp" type="tel" maxlength="20"></label>
        <label>Email (optional)<input name="email" type="email" maxlength="120" autocomplete="email"></label>
        <label>Special instructions (optional)<textarea name="notes" maxlength="500" rows="3"></textarea></label>
        <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <p>Pickup only for now. By sending a request you agree to the <a href="/legal/rental-agreement">Rental Agreement</a> and <a href="/legal/privacy-policy">Privacy Policy</a>.</p>
        <button class="btn btn--primary" type="submit">Send booking request</button>
        <p id="booking-status" role="alert"></p>
      </form>
      <noscript><p>Booking needs JavaScript.</p></noscript>
      <script type="module" src="/assets/js/book.js"></script>
    </div></section>`,
  };
}
