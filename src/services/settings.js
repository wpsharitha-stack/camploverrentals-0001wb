import { SITE } from '../data/site.js';
import { SETTINGS } from '../admin/resources.js';

// Values saved in the admin panel override the defaults in src/data/site.js.
export async function loadSettings(db) {
  const { results } = await db.prepare('SELECT key, value FROM website_settings').all();
  for (const { key, value } of results) SITE[key] = key === 'preview' ? value === '1' : value;
  return SITE;
}

export const readSettings = async (db) => {
  const site = await loadSettings(db);
  return Object.fromEntries(SETTINGS.map((f) => [f.name, site[f.name] ?? '']));
};

export async function saveSettings(db, values) {
  await db.batch(Object.entries(values).map(([key, value]) =>
    db.prepare(`INSERT INTO website_settings (key, value) VALUES (?1, ?2)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`).bind(key, String(value))));
}
