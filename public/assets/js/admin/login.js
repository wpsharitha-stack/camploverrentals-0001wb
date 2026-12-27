import { deriveKey } from './derive.js';

const form = document.querySelector('#login-form');
const error = document.querySelector('#login-error');
const submit = form.querySelector('[type=submit]');

document.querySelector('#show-password').addEventListener('change', (event) => {
  form.elements.password.type = event.target.checked ? 'text' : 'password';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  error.textContent = '';
  submit.disabled = true;
  submit.textContent = 'Signing in…';
  try {
    const email = form.elements.email.value.trim().toLowerCase();
    const key = await deriveKey(email, form.elements.password.value);
    const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, key }) });
    if (response.ok) return location.assign('/admin');
    error.textContent = (await response.json().catch(() => ({}))).error ?? 'Something went wrong';
  } catch {
    error.textContent = 'Could not reach the server. Check your connection.';
  }
  submit.disabled = false;
  submit.textContent = 'Sign in';
});
