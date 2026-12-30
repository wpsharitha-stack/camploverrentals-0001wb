// Mobile menu
const button = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (button && nav) {
  button.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      button.focus();
    }
  });
}

// FAQ: an opened answer scrolls into view inside its own panel, so the page itself does not move.
for (const panel of document.querySelectorAll('.faq')) {
  panel.addEventListener('toggle', (event) => {
    const item = event.target;
    if (!item.open) return;
    const below = item.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom;
    const above = item.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    if (below > 0) panel.scrollBy({ top: Math.min(below + 8, above), behavior: 'smooth' });
  }, true);
}
