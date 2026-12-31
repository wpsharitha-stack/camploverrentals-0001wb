const form = document.querySelector('#review-form');
const status = document.querySelector('#review-status');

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
