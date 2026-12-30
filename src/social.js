import { SITE } from './data/site.js';
import { SOCIAL_ICONS } from './social-icons.js';

// Real addresses are saved in Admin > Settings. The placeholders show only while Preview mode is on.
export const SOCIAL = [
  { id: 'facebook', label: 'Facebook', setting: 'facebookUrl', placeholder: 'https://www.facebook.com/' },
  { id: 'instagram', label: 'Instagram', setting: 'instagramUrl', placeholder: 'https://www.instagram.com/' },
  { id: 'youtube', label: 'YouTube', setting: 'youtubeUrl', placeholder: 'https://www.youtube.com/' },
  { id: 'tiktok', label: 'TikTok', setting: 'tiktokUrl', placeholder: 'https://www.tiktok.com/' },
];

const attribute = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function socialLinks(extra = '') {
  const items = SOCIAL.map((s) => {
    const saved = SITE[s.setting];
    const url = saved?.startsWith('https://') ? saved : SITE.preview ? s.placeholder : '';
    return url && `<li><a href="${attribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="${s.label} (opens in a new tab)" title="${s.label}">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${SOCIAL_ICONS[s.id]}"/></svg></a></li>`;
  }).filter(Boolean).join('');
  return items ? `<ul class="social${extra}">${items}</ul>` : '';
}
