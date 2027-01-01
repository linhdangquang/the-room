import { test } from 'node:test';
import assert from 'node:assert/strict';
import { autoStation, skyAt, weatherAt, weatherDetails } from '../src/hanoi.js';

test('auto radio follows Hanoi time and prioritizes wet weather', () => {
  assert.equal(autoStation('07:15'),'acoustic');
  assert.equal(autoStation('10:00'),'lofi');
  assert.equal(autoStation('16:45',{sunset:'17:25'}),'synthwave');
  assert.equal(autoStation('22:00'),'ambient');
  assert.equal(autoStation('22:00',{sky:'storm'}),'rain');
  assert.equal(autoStation('08:00',{sky:'rain'}),'rain');
});

test('uses Hanoi sunrise and sunset for automatic lighting with safe fallbacks', () => {
  const current={weather_code:2,temperature_2m:22,relative_humidity_2m:60};
  const daily={sunrise:['2026-12-31T06:32'],sunset:['2026-12-31T17:25']};
  const conditions=weatherDetails({current,daily});
  assert.equal(conditions.humidity,60);
  assert.equal(skyAt('07:10','auto',conditions),'twilight');
  assert.equal(skyAt('18:40','auto',conditions),'night');
  assert.equal(skyAt('18:40','auto',weatherDetails({current})),'twilight');
  assert.equal(weatherDetails({current,daily:{sunrise:['invalid']}}).sunrise,null);
  assert.equal(weatherDetails({}),null);
});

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
