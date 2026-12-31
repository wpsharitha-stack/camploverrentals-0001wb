import { deriveKey } from './derive.js';

const form = document.querySelector('#reset-form');
const status = document.querySelector('#reset-status');
const submit = form.querySelector('[type=submit]');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const { email: rawEmail, recoveryKey, password, again } = Object.fromEntries(new FormData(form));
  const email = rawEmail.trim().toLowerCase();
  status.className = 'error';
  if (password.length < 12) { status.textContent = 'Use at least 12 characters.'; return; }
  if (password !== again) { status.textContent = 'The two passwords are different.'; return; }
  submit.disabled = true;
  status.textContent = 'Saving…';
  try {
    const response = await fetch('/api/auth/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, recoveryKey, key: await deriveKey(email, password) }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error ?? 'Something went wrong');
    form.reset();
    status.className = 'ok';
    status.textContent = 'Password changed. Sign in with the new password above.';
  } catch (error) {
    status.textContent = error.message;
  }
  submit.disabled = false;
});
