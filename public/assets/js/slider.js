// Home page slider. Without JavaScript it is still a row you can swipe.
const root = document.querySelector('[data-slider]');

if (root) {
  const track = root.querySelector('.slider__track');
  const count = track.children.length;
  const counter = root.querySelector('.slider__count');
  const playButton = root.querySelector('[data-play]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !still.matches;
  let held = false;
  let visible = true;

  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  // Jumping from one end to the other is instant, so the photos in between are not all downloaded.
  const go = (index) => {
    const next = (index + count) % count;
    const smooth = !still.matches && Math.abs(next - current()) === 1;
    track.scrollTo({ left: next * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  };
  let timer;
  // Every press restarts the five seconds, so a photo never changes right after you chose it.
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(() => { if (playing && !held && visible && !document.hidden) go(current() + 1); }, 5000);
  };
  const label = () => {
    playButton.textContent = playing ? '❚❚' : '▶';
    playButton.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
  };

  root.querySelector('[data-prev]').addEventListener('click', () => { go(current() - 1); restart(); });
  root.querySelector('[data-next]').addEventListener('click', () => { go(current() + 1); restart(); });
  playButton.addEventListener('click', () => { playing = !playing; label(); restart(); });
  track.addEventListener('scroll', () => { counter.textContent = `${current() + 1} / ${count}`; }, { passive: true });

  // Wait while someone is looking closely: mouse over, keyboard focus or a finger on it.
  // The play button itself does not hold the slideshow, so pressing Play starts it.
  for (const type of ['mouseenter', 'touchstart']) track.addEventListener(type, () => { held = true; }, { passive: true });
  for (const type of ['mouseleave', 'touchend', 'touchcancel']) track.addEventListener(type, () => { held = false; }, { passive: true });
  track.addEventListener('focusin', () => { held = true; });
  track.addEventListener('focusout', () => { held = false; });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(root);

  restart();
  root.classList.add('is-ready');
  label();
}
