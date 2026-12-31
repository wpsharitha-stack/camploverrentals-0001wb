import { SITE } from './data/site.js';

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const embedUrl = (query) => `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=11&output=embed`;
export const openUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const town = (name) => ({ name, query: `${name}, Sri Lanka` });
export const PICKUP = ['Kurunegala', 'Matale', 'Kandy', 'Anuradhapura'].map(town);
export const PLACES = ['Kurunegala', 'Anuradhapura', 'Matale', 'Kandy', 'Nuwara Eliya'].map(town);

// The list and its links work even when the embedded map is blocked.
function mapBlock(id, title, note, places) {
  return `<div class="map" data-map><h3 id="${id}">${title}</h3><p>${note}</p>
    <ul class="map__places" aria-labelledby="${id}">${places.map((p, i) => `<li>
      <button type="button" data-map-src="${esc(embedUrl(p.query))}" data-map-title="Map of ${esc(p.name)}" aria-pressed="${i === 0}"><span aria-hidden="true">📍</span> ${esc(p.name)}</button>
      <a href="${esc(openUrl(p.query))}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.name)} in Google Maps">Open map ↗</a></li>`).join('')}</ul>
    <iframe class="map__frame" src="${esc(embedUrl(places[0].query))}" title="Map of ${esc(places[0].name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>
  </div>`;
}

export function mapSection() {
  const pickup = PICKUP.map((p) => (p.name === 'Kurunegala' && SITE.address ? { ...p, query: SITE.address } : p));
  return `<section class="maps" aria-labelledby="maps-title"><h2 id="maps-title">Pickup locations and destinations</h2>
    <div class="maps__grid">
      ${mapBlock('map-pickup', 'Pickup locations', 'We agree the exact meeting point and time with you when we confirm your booking.', pickup)}
      ${mapBlock('map-places', 'Travel destinations', 'Ideas for your trip. We rent equipment only.', PLACES)}
    </div></section>`;
}
