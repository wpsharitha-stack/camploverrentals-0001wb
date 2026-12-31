import { SITE } from './data/site.js';
import { LEGAL, ABOUT, BRAND } from './data/content.js';
import { socialLinks } from './social.js';
import { MENU, CLOSE, CHAT } from './icons.js';

export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const lkr = (n) => `LKR ${n.toLocaleString('en-US')}`;

export function whatsappLink(message, label = 'Ask on WhatsApp', className = 'btn btn--primary', icon = '') {
  if (!/^\d{10,15}$/.test(SITE.whatsapp)) return '';
  const href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
  return `<a class="${className}" href="${href}" target="_blank" rel="noopener noreferrer"${label ? '' : ' aria-label="Chat with us on WhatsApp"'}>${icon}${esc(label)}</a>`;
}

const NAV = [['/equipment', 'Equipment'], ['/packages', 'Packages'], ['/book', 'Book'], ['/destinations', 'Destinations'], ['/about', 'About'], ['/faq', 'FAQ'], ['/contact', 'Contact']];

export function breadcrumbs(items) {
  const all = [['/', 'Home'], ...items];
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${all.map(([href, label], i) =>
    i === all.length - 1 ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ol></nav>`;
}

const links = (list) => `<ul>${list.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul>`;

function footer() {
  const contact = [
    SITE.phone && `<li><a href="tel:${esc(SITE.phone)}">${esc(SITE.phone)}</a></li>`,
    SITE.email && `<li><a class="email" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></li>`,
    SITE.address && `<li>${esc(SITE.address)}</li>`,
    '<li><a href="/contact">Send us a message</a></li>',
  ].filter(Boolean).join('');
  return `<footer class="footer">
    <div class="container footer__grid">
      <div class="footer__about">
        <p class="footer__brand"><img src="/assets/icons/logo-light-text.webp" width="250" height="56" alt="${esc(SITE.name)}"></p>
        <p>${esc(ABOUT)}</p>
        ${socialLinks()}
      </div>
      <nav aria-label="Footer"><h2>Explore</h2>${links(NAV)}</nav>
      <nav aria-label="Policies"><h2>Policies</h2>${links(Object.entries(LEGAL).map(([slug, { title }]) => [`/legal/${slug}`, title]))}</nav>
      <div class="footer__contact"><h2>Contact</h2><ul>${contact}</ul></div>
    </div>
    <div class="container footer__bottom">
      <p>&copy; ${new Date().getFullYear()} ${BRAND}</p>
      <p><a href="https://facebook.com/dbirdb" target="_blank" rel="noopener noreferrer">Developed by DBIRDB Busines Solutions</a></p>
    </div>
  </footer>`;
}

// Hidden until a WhatsApp number is saved in Admin > Settings.
function floatingWhatsApp() {
  const link = whatsappLink(`Hi ${SITE.name}, I would like to ask about renting equipment.`, '', 'wa-float', CHAT);
  return link ? `<aside aria-label="WhatsApp">${link}</aside>` : '';
}

// A hiker with a backpack, facing left, leading the text across the bar.
const WALKER = `<svg class="walker" viewBox="0 0 24 32" aria-hidden="true" focusable="false">
  <g class="walker__leg walker__leg--back"><path d="M12 19l2 6 1 5h-2.5"/></g>
  <rect class="walker__pack" x="13" y="8" width="7" height="11" rx="3"/>
  <circle cx="10.5" cy="4.5" r="3"/><path class="walker__body" d="M11.5 9l.5 10"/><path d="M11.5 11l-3 4-2 1"/>
  <g class="walker__leg walker__leg--front"><path d="M12 19l-2 6-1 5H6.5"/></g>
</svg>`;

// The announcement is always shown. The second copy only fills the loop, so screen readers skip it.
function promo() {
  if (!SITE.promoText) return '';
  const link = /^(\/(?!\/)|https:\/\/)/.test(SITE.promoLink ?? '') ? SITE.promoLink : '';
  const text = esc(SITE.promoText);
  const item = (hidden) => `<div class="promo__item"${hidden ? ' aria-hidden="true"' : ''}>${WALKER}<p>${link ? `<a href="${esc(link)}"${hidden ? ' tabindex="-1"' : ''}>${text}</a>` : text}</p></div>`;
  return `<aside class="promo" aria-label="Announcement"><div class="promo__track">${item(false)}${item(true)}</div></aside>`;
}

export function layout({ path, title, description, body, origin, image = '/assets/images/og.jpg', data = '', noindex = false }) {
  const full = `${title} | ${SITE.name}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(full)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex || SITE.preview ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(origin + path)}">`}
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(full)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(origin + path)}">
  <meta property="og:site_name" content="${esc(SITE.name)}">
  <meta property="og:image" content="${esc(origin + image)}">
  <meta name="twitter:card" content="summary_large_image">
  ${SITE.preview ? '' : data}
  <meta name="theme-color" content="#e9dfc9">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="/assets/icons/favicon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="stylesheet" href="/assets/css/tokens.css">
  <link rel="stylesheet" href="/assets/css/styles.css">
  <script src="/assets/js/nojs.js"></script>
  <script type="module" src="/assets/js/main.js"></script>
  <script type="module" src="/assets/js/snow.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  ${promo()}
  <header class="header">
    <div class="container header__row">
      <a class="brand" href="/"><img src="/assets/icons/logo-dark-text.webp" width="214" height="48" alt="${esc(SITE.name)}"></a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Open menu">${MENU}${CLOSE}</button>
      <nav class="nav" id="nav" aria-label="Main"><ul>${NAV.map(([href, label]) =>
        `<li><a href="${href}"${path.startsWith(href) ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav>
    </div>
  </header>
  <div class="nav-backdrop" aria-hidden="true"></div>
  ${SITE.preview ? '<aside class="notice" aria-label="Preview notice">Preview site: equipment, prices and quantities are demo data.</aside>' : ''}
  <main id="main">${body}</main>
  ${footer()}
  ${floatingWhatsApp()}
</body>
</html>`;
}
