import test from 'node:test';
import assert from 'node:assert/strict';
import { copy } from '../src/i18n.js';

test('both languages cover the same controls', () => {
  assert.deepEqual(Object.keys(copy.vi).sort(), Object.keys(copy.en).sort());
  for (const lang of ['vi', 'en']) {
    for (const text of Object.values(copy[lang])) assert.ok(text.trim());
  }
});
