import test from 'node:test';
import assert from 'node:assert/strict';
import { jsonLd, robots, siteOrigin } from '../src/seo.js';
import { SITE } from '../src/data/site.js';

test('stored text cannot break out of the structured data', () => {
  const out = jsonLd({ name: '</script><script>alert(1)</script>' });
  assert.equal(out.match(/<\/script>/g).length, 1);
});
test('the address comes from the request until SITE_URL is set', () => {
  const url = new URL('https://x.workers.dev/faq');
  assert.equal(siteOrigin(url, {}), 'https://x.workers.dev');
  assert.equal(siteOrigin(url, { SITE_URL: 'https://example.lk/' }), 'https://example.lk');
});
test('the sitemap is announced only after preview mode is off', async () => {
  SITE.preview = true;
  assert.doesNotMatch(await robots('https://a.lk').text(), /Sitemap/);
  SITE.preview = false;
  assert.match(await robots('https://a.lk').text(), /Sitemap: https:\/\/a\.lk\/sitemap\.xml/);
  SITE.preview = true;
});
