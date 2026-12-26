const form = document.querySelector('#contact-form');
const status = document.querySelector('#contact-status');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    form.reset();
    status.textContent = 'Thank you. Your message was received.';
  } catch (error) {
    status.textContent = error.message || 'The message was not sent. Please try again.';
  } finally {
    button.disabled = false;
  }
});
