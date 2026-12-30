// Inline SVG icons for server-rendered pages. Drawn for this project on a 24px grid.
const svg = (paths, extra = '') => `<svg class="icon${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const MENU = svg('<path d="M4 7h16M4 12h16M4 17h16"/>', ' icon--open');
export const CLOSE = svg('<path d="M6 6l12 12M18 6L6 18"/>', ' icon--close');
export const CHAT = svg('<path d="M4 20l1.4-4.2A8 8 0 1 1 8.4 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2z"/>');

const TENT = '<path d="M3 20L12 5l9 15z"/><path d="M12 12l-4 8M12 12l4 8"/>';
const CATEGORY = {
  'camping-tents': TENT,
  'sleeping-bags': '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M9 9h6M12 9v12"/>',
  'sleeping-mats': '<circle cx="7" cy="14" r="4"/><circle cx="7" cy="14" r="1"/><path d="M7 10h13v8H7"/>',
  'camping-chairs': '<path d="M6 4l2 9h9M7 9h8M8 13l-2 7M16 13l2 7M9 13l7 7"/>',
  'camping-tables': '<path d="M3 9h18M5 9l12 11M19 9L7 20"/>',
  'cooking-equipment': '<path d="M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM3 10h18M9 6V4M12 7V4M15 6V4"/>',
  'gas-stoves': '<path d="M12 3c3 3 4 5 4 7a4 4 0 0 1-8 0c0-1.5 1-3 2-3 0 2 1 2 2 2 0-2-1-4 0-6zM5 17h14M7 17l-1 4M17 17l1 4"/>',
  'camping-lights': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.900c.3.3.5.7.5 1.100h6c0-.4.2-.8.5-1.100A6 6 0 0 0 12 3z"/>',
  lanterns: '<path d="M9 6a3 3 0 0 1 6 0M7 6h10M8 6v12M16 6v12M6 18h12v3H6zM12 10c1.5 1.5 1.5 4 0 4s-1.5-2.5 0-4z"/>',
  backpacks: '<path d="M6 10a6 6 0 0 1 12 0v11H6zM9 5V3h6v2M9 14h6v4H9z"/>',
  'hiking-equipment': '<path d="M3 20l6-11 4 7 2-3 6 7zM16 4v5M16 4l4 1.5-4 1.5"/>',
  'power-stations': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M7 7V4h10v3M13 10l-3 4h4l-3 4"/>',
  'outdoor-accessories': '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.500l-2 5-5 2 2-5z"/>',
  'camping-bundles': '<path d="M3 8l9-4 9 4-9 4zM3 8v8l9 4 9-4V8M12 12v8"/>',
};
// Categories added later in the admin get the tent.
export const categoryIcon = (slug) => svg(Object.hasOwn(CATEGORY, slug) ? CATEGORY[slug] : TENT);
export const HELP = svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/>');
