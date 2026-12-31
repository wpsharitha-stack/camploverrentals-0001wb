// On small screens the admin menu is a drawer that slides in from the left.
const root = document.documentElement;
const side = document.querySelector('.side');
const main = document.querySelector('.main');
const opener = document.querySelector('#drawer-open');
const closer = document.querySelector('#drawer-close');
const backdrop = document.querySelector('.drawer-backdrop');

export function setDrawer(open, returnFocus = true) {
  const was = root.classList.contains('drawer-open');
  root.classList.toggle('drawer-open', open);
  opener.setAttribute('aria-expanded', String(open));
  main.inert = open; // the keyboard stays inside the menu
  if (open) closer.focus();
  else if (was && returnFocus) opener.focus();
}

opener.addEventListener('click', () => setDrawer(true));
closer.addEventListener('click', () => setDrawer(false));
backdrop.addEventListener('click', () => setDrawer(false));
side.addEventListener('keydown', (event) => { if (event.key === 'Escape') setDrawer(false); });
matchMedia('(min-width: 60rem)').addEventListener('change', () => setDrawer(false, false));
