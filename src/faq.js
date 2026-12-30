import { esc } from './layout.js';

// A panel of fixed height: opening a question never moves the footer.
export const faqPanel = (list, extra = '') => `<div class="faq${extra}" role="region" tabindex="0" aria-label="Questions and answers">${
  list.map((f) => `<details><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}</div>`;
