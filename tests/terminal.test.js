import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../src/terminal.js';

test('terminal commands parse case-insensitively with arguments', () => {
  assert.deepEqual(parseCommand('  RADIO Lofi '), { cmd: 'radio', arg: 'lofi' });
  assert.deepEqual(parseCommand('Light night'), { cmd: 'light', arg: 'night' });
  assert.deepEqual(parseCommand('help'), { cmd: 'help', arg: '' });
  assert.deepEqual(parseCommand('   '), { cmd: '', arg: '' });
});
