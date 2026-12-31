// Loaded in <head> so the mobile menu does not flash open.
document.documentElement.classList.add('js');
try {
  if (sessionStorage.getItem('promo-off')) document.documentElement.classList.add('promo-off');
} catch { /* storage blocked: the announcement simply shows */ }
// A newly opened page starts at the top. Back, forward and #links keep the browser's own position.
document.addEventListener('DOMContentLoaded', () => {
  const entry = performance.getEntriesByType('navigation')[0];
  if (!location.hash && entry?.type === 'navigate') window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
});
