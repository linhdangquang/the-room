import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderEffect } from '../src/effects.js';

test('room actions produce short, audible effects with headroom and quiet edges', () => {
  for (const name of ['tap','switch','paper','turn','in','out','reset','tune','cat','sit','purr']) {
    const samples=renderEffect(name,48000);
    assert.ok(samples.length<48000, name);
    assert.ok(samples.some(x=>Math.abs(x)>.01), name);
    assert.ok(samples.every(x=>Math.abs(x)<.5), name);
    assert.ok(Math.abs(samples[0])<.001 && Math.abs(samples.at(-1))<.001, name);
  }
});
