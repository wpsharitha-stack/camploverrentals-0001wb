// Mobile menu
const button = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');

const backdrop = document.querySelector('.nav-backdrop');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  backdrop?.classList.toggle('is-open', open);
  document.documentElement.classList.toggle('menu-open', open);
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (button && nav) {
  button.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  backdrop?.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      button.focus();
    }
  });
  // Never come back to an open menu (Back button) or keep it locked after turning the screen.
  window.addEventListener('pagehide', () => setMenu(false));
  matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));
}

document.querySelector('.promo__close')?.addEventListener('click', () => {
  document.documentElement.classList.add('promo-off');
  try { sessionStorage.setItem('promo-off', '1'); } catch { /* closed for this page only */ }
});

// Offer countdowns. The time left comes from the server, so a wrong phone clock does not matter.
const offers = [...document.querySelectorAll('.offer[data-left]')];
if (offers.length) {
  const started = performance.now();
  const two = (n) => String(n).padStart(2, '0');
  const tick = () => {
    for (const offer of offers) {
      const left = Math.max(0, Number(offer.dataset.left) - Math.floor((performance.now() - started) / 1000));
      const days = Math.floor(left / 86400);
      offer.querySelector('[data-countdown]').textContent = left
        ? `ends in ${days ? `${days}d ` : ''}${two(Math.floor(left / 3600) % 24)}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`
        : 'has ended. Refresh to see the current price.';
    }
  };
  tick();
  setInterval(tick, 1000);
}

// Map: choosing a place shows it in the embedded map.
for (const map of document.querySelectorAll('[data-map]')) {
  const frame = map.querySelector('iframe');
  map.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-map-src]');
    if (!choice) return;
    frame.src = choice.dataset.mapSrc;
    frame.title = choice.dataset.mapTitle;
    map.querySelectorAll('[data-map-src]').forEach((b) => b.setAttribute('aria-pressed', String(b === choice)));
  });
}
