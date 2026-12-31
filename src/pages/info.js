import { LEGAL, ABOUT } from '../data/content.js';
import { listCategories, listPackages, listDestinations, getDestination, listFaqs } from '../services/catalog.js';
import { SITE } from '../data/site.js';
import { jsonLd, faqData } from '../seo.js';
import { CHAT } from '../icons.js';
import { socialLinks } from '../social.js';
import { mapSection } from '../maps.js';
import { faqPanel } from '../faq.js';
import { esc, lkr, breadcrumbs, whatsappLink } from '../layout.js';

const page = (crumbs, title, description, inner) => ({
  title,
  description,
  body: `<section class="section"><div class="container">${breadcrumbs(crumbs)}<h1>${esc(title)}</h1>${inner}</div></section>`,
});

export async function packages(_slug, env) {
  const cards = (await listPackages(env.DB)).map((pack) => {
    const { lines } = pack;
    const full = lines.reduce((sum, l) => sum + l.product.daily * l.qty, 0);
    const price = Math.round(full * (100 - pack.discount) / 100);
    return `<li class="card card--package">
      <div class="card__head"><span class="tag">${pack.discount}% package saving</span><h2>${esc(pack.name)}</h2><p>${esc(pack.summary)}</p></div>
      <div class="card__body">
        <ul class="ticks">${lines.map((l) => `<li>${l.qty} × <a href="/product/${l.product.slug}">${esc(l.product.name)}</a></li>`).join('')}</ul>
        <p class="price">${lkr(price)} <small>/ day</small> <s>${lkr(full)}</s></p>
        <a class="btn btn--primary" href="/book?package=${esc(pack.slug)}">Book this package</a>
      </div></li>`;
  }).join('');
  return page([['/packages', 'Packages']], 'Rental Packages', 'Camping equipment packages for solo travellers, couples, families and hikers.', `<ul class="grid grid--packages">${cards}</ul>`);
}

const NOTE = '<p>We rent equipment only. We do not provide tours, transport, guides or accommodation. Camping is restricted in many parks and forest reserves, so check the rules and permits with the relevant authority before you go.</p>';

export const destinations = async (_slug, env) => page([['/destinations', 'Destinations']], 'Outdoor Destinations', 'Outdoor places in Sri Lanka and the equipment to consider.',
  `${NOTE}<ul class="grid">${(await listDestinations(env.DB)).map((d) => `<li class="card"><h2><a href="/destinations/${d.slug}">${esc(d.name)}</a></h2><p>${esc(d.text)}</p></li>`).join('')}</ul>${mapSection()}`);

export async function destination(slug, env) {
  const d = await getDestination(env.DB, slug);
  if (!d) return null;
  const categories = await listCategories(env.DB);
  const gear = categories.filter((c) => d.gear.includes(c.slug));
  return page([['/destinations', 'Destinations'], [`/destinations/${slug}`, d.name]], d.name, d.text,
    `<p><strong>Location:</strong> ${esc(d.location)}</p><p>${esc(d.text)}</p>
    <h2>Camping tips</h2><ul><li>Check the weather before you leave.</li><li>Tell someone your route and return time.</li><li>Carry drinking water and take all rubbish back with you.</li></ul>
    <h2>Equipment to consider</h2><ul class="chips">${gear.map((c) => `<li><a href="/equipment/${c.slug}">${esc(c.name)}</a></li>`).join('')}</ul>${NOTE}`);
}

export const about = () => page([['/about', 'About']], 'About Us', `About ${SITE.name}.`,
  `<p class="lead">${esc(ABOUT)}</p>
  <p>This suits travellers who cannot carry camping gear, families trying camping for the first time, and groups planning an outing.</p>
  <p><a class="btn btn--primary" href="/equipment">Explore Equipment</a></p>`);

export function contact() {
  const rows = [
    SITE.phone && `<dt>Phone</dt><dd><a href="tel:${esc(SITE.phone)}">${esc(SITE.phone)}</a></dd>`,
    SITE.email && `<dt>Email</dt><dd><a class="email" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></dd>`,
    SITE.address && `<dt>Location</dt><dd>${esc(SITE.address)}</dd>`,
    SITE.mapUrl && `<dt>Map</dt><dd><a href="${esc(SITE.mapUrl)}" target="_blank" rel="noopener">Open in Google Maps</a></dd>`,
  ].filter(Boolean).join('');
  const wa = whatsappLink(`Hi ${SITE.name}, I would like to ask about renting equipment. My dates are: `, 'Start a WhatsApp chat', 'btn btn--whatsapp', CHAT);
  return page([['/contact', 'Contact']], 'Contact Us', `Contact ${SITE.name}.`,
    `${rows ? `<dl class="facts">${rows}</dl>` : ''}${wa ? `<div class="card wa-card"><h2>Chat on WhatsApp</h2><p>The message is filled in for you. Add your dates and press send.</p>${wa}</div>` : ''}
    ${socialLinks() && `<h2>Follow us</h2>${socialLinks(' social--light')}`}
    <h2>Send us a message</h2>
    <form class="form" id="contact-form">
      <label>Name<input name="name" required maxlength="80" autocomplete="name"></label>
      <label>Email<input name="email" type="email" maxlength="120" autocomplete="email"></label>
      <label>Phone<input name="phone" type="tel" maxlength="20" autocomplete="tel"></label>
      <p>Give an email address or a phone number.</p>
      <label>Message<textarea name="message" required minlength="10" maxlength="2000" rows="5"></textarea></label>
      <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <p>We use these details only to reply to you. See the <a href="/legal/privacy-policy">Privacy Policy</a>.</p>
      <button class="btn btn--primary" type="submit">Send message</button>
      <p id="contact-status" role="status"></p>
    </form>
    <noscript><p>The form needs JavaScript.</p></noscript>
    <section class="review" id="review" aria-labelledby="review-title"><h2 id="review-title">Write a review</h2>
      <p>Rented from us? Tell others how it went. Your name and review may be shown on this website after we check it.</p>
      <form class="form" id="review-form">
        <label>Your name<input name="name" autocomplete="name" minlength="2" maxlength="60" required></label>
        <fieldset class="rating"><legend>Your rating</legend>
          <div class="rating__row"><div class="rating__stars" role="radiogroup" aria-label="Your rating" aria-required="true">${['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'].map((word, i) => `<label class="star"><input type="radio" name="rating" value="${i + 1}" data-word="${word}" aria-label="${i + 1} ${i ? 'stars' : 'star'}, ${word}" required><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z"/></svg></label>`).join('')}</div>
          <span class="rating__text" aria-hidden="true">Tap a star</span></div>
        </fieldset>
        <label>What did you rent? (optional)<input name="equipment" maxlength="80"></label>
        <label>Your review<textarea name="body" rows="4" minlength="10" maxlength="600" required></textarea></label>
        <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <button class="btn btn--primary" type="submit">Send review</button>
        <p id="review-status" role="status"></p>
      </form>
    </section>
    <script type="module" src="/assets/js/review.js"></script>
    ${mapSection()}
    <script type="module" src="/assets/js/contact.js"></script>`);
}

export async function faq(_slug, env) {
  const list = await listFaqs(env.DB);
  return {
    ...page([['/faq', 'FAQ']], 'Frequently Asked Questions', 'Rental periods, deposits, returns, damage, cancellations, delivery and payment.',
      faqPanel(list)),
    data: jsonLd(faqData(list)),
  };
}

// A string is a paragraph and an array is a list.
const block = (part) => Array.isArray(part) ? `<ul>${part.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(part)}</p>`;

export function legal(slug) {
  if (!Object.hasOwn(LEGAL, slug)) return null;
  const { title, date, sections } = LEGAL[slug];
  return page([[`/legal/${slug}`, title]], title, `${title} of ${SITE.name}.`,
    `<div class="legal">${date ? `<p><strong>Effective Date:</strong> ${date}</p>` : ''}${sections.map(([heading, ...parts]) =>
      `${heading ? `<h2>${esc(heading)}</h2>` : ''}${parts.map(block).join('')}`).join('')}</div>`);
}
