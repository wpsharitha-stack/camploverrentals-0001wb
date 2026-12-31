import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../src/version.js';
import { documentType } from '../src/services/documents.js';
import { categoryIcons } from '../src/icons.js';

test('dashboard version matches package.json', () => {
  assert.equal(APP_VERSION, JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version);
});

test('ID files are judged by their content', () => {
  const bytes = (...v) => new Uint8Array(v);
  assert.deepEqual(documentType(bytes(0x25, 0x50, 0x44, 0x46, 0x2d, 0x31)), ['application/pdf', 'pdf']);
  assert.deepEqual(documentType(bytes(0xff, 0xd8, 0xff, 0xe0)), ['image/jpeg', 'jpg']);
  assert.equal(documentType(new TextEncoder().encode('<svg onload=alert(1)>')), null);
  assert.equal(documentType(bytes()), null);
});

test('category icons are never repeated, even for unknown names', () => {
  const names = ['Binoculars', 'Camping Gear', 'Outdoor Items', 'Tents', 'Family Tents', 'Cameras', 'Misc', 'New Things'];
  const icons = categoryIcons(names.map((name, i) => ({ slug: `c${i}`, name, icon: '' })));
  assert.equal(new Set(icons).size, names.length);
});
