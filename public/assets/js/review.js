const form = document.querySelector('#review-form');
const status = document.querySelector('#review-status');

// Stars: hovering previews, clicking or the arrow keys choose.
const stars = [...(form?.querySelectorAll('.star') ?? [])];
const ratingText = form?.querySelector('.rating__text');
const chosen = () => Number(form.querySelector('[name=rating]:checked')?.value ?? 0);

function paint(count) {
  stars.forEach((star, i) => star.classList.toggle('is-on', i < count));
  ratingText.textContent = count ? `${count}.0 – ${stars[count - 1].querySelector('input').dataset.word}` : 'Tap a star';
}

stars.forEach((star, i) => star.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') paint(i + 1); }));
form?.querySelector('.rating__stars').addEventListener('pointerleave', () => paint(chosen()));
form?.addEventListener('change', (event) => { if (event.target.name === 'rating') { paint(chosen()); status.textContent = ''; } });
form?.addEventListener('reset', () => setTimeout(() => paint(0)));
form?.addEventListener('invalid', (event) => { if (event.target.name === 'rating') status.textContent = 'Choose a star rating.'; }, true);

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('[type=submit]');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    form.reset();
    status.textContent = 'Thank you. Your review will appear after we check it.';
  } catch (error) {
    status.textContent = error.message || 'The review was not sent. Please try again.';
  } finally {
    button.disabled = false;
  }
});
