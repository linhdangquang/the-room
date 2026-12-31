import test from 'node:test';
import assert from 'node:assert/strict';
import { copy } from '../src/i18n.js';

test('both languages cover the same controls', () => {
  assert.deepEqual(Object.keys(copy.vi).sort(), Object.keys(copy.en).sort());
  for (const lang of ['vi', 'en']) {
    const { weather, ...ui } = copy[lang];
    assert.deepEqual(Object.keys(weather).sort(), Object.keys(copy.en.weather).sort());
    for (const text of [...Object.values(ui), ...Object.values(weather)]) assert.ok(text.trim());
  }
});
