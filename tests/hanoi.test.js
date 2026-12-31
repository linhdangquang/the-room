import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skyAt, weatherAt } from '../src/hanoi.js';

test('Hanoi lighting switches at dawn and dusk, with manual overrides', () => {
  const times = ['04:59','05:00','07:00','16:59','17:00','19:00','23:59'];
  assert.deepEqual(times.map(time=>skyAt(time,'auto')),
    ['night','twilight','day','day','twilight','night','night']);
  assert.equal(skyAt('02:00','day'),'day');
  assert.equal(skyAt('12:00','night'),'night');
});

test('current forecast maps to the window scene or falls back without a temperature', () => {
  for (const [weather_code,sky] of [[0,'clear'],[2,'cloudy'],[45,'fog'],[81,'rain'],[85,'snow'],[99,'storm']]) {
    assert.deepEqual(weatherAt({weather_code,temperature_2m:18.2}),{sky,temperature:18});
  }
  assert.equal(weatherAt(),null);
  assert.equal(weatherAt({weather_code:1,temperature_2m:null}),null);
  assert.equal(weatherAt({weather_code:999,temperature_2m:20}),null);
});
