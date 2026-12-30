// Home page slider. Without JavaScript it is still a row you can swipe.
const root = document.querySelector('[data-slider]');

if (root) {
  const track = root.querySelector('.slider__track');
  const strip = root.querySelector('.slider__dots');
  const dots = [...strip.children];
  const count = dots.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let held = false;
  let visible = true;
  let chosen = false;
  let shown = 0;

  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  // Jumping further than one photo is instant, so the photos in between are not all downloaded.
  const go = (index) => {
    const next = (index + count) % count;
    const smooth = !still.matches && Math.abs(next - current()) === 1;
    track.scrollTo({ left: next * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  };
  // Only a few dots fit, so the row slides to keep the active one in the middle.
  const mark = () => {
    const index = current();
    if (index === shown && dots[index].hasAttribute('aria-current')) return;
    dots[shown].removeAttribute('aria-current');
    dots[index].setAttribute('aria-current', 'true');
    shown = index;
    const dot = dots[index];
    strip.scrollTo({ left: dot.offsetLeft - (strip.clientWidth - dot.offsetWidth) / 2, behavior: still.matches ? 'instant' : 'smooth' });
  };

  track.addEventListener('scroll', mark, { passive: true });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { chosen = true; go(i); }));

  // There is no pause button, so automatic movement stops for good once the visitor takes over,
  // and waits while the mouse is over the photos or the keyboard is inside the slider.
  root.addEventListener('mouseenter', () => { held = true; });
  root.addEventListener('mouseleave', () => { held = false; });
  root.addEventListener('focusin', () => { chosen = true; });
  for (const type of ['touchstart', 'wheel']) track.addEventListener(type, () => { chosen = true; }, { passive: true });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(root);

  if (!still.matches) {
    setInterval(() => { if (!chosen && !held && visible && !document.hidden) go(current() + 1); }, 5000);
  }
  root.classList.add('is-ready');
}
