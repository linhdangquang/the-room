import { test } from 'node:test';
import assert from 'node:assert/strict';
import { music, tracks } from '../src/music.js';

// Minimal AudioContext stub: records oscillator starts so scheduling can be asserted.
function fakeContext() {
  const param = () => ({ value: 0, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const node = extra => ({ connect(dest) { return dest; }, disconnect() {}, ...extra });
  const started = [];
  const ctx = {
    currentTime: 0, sampleRate: 48000, destination: {},
    createGain: () => node({ gain: param() }),
    createOscillator: () => node({ type: 'sine', frequency: param(), start(t) { started.push({ t, f: this.frequency.value }); }, stop() {}, onended: null }),
    createBiquadFilter: () => node({ type: '', frequency: param(), Q: param() }),
    createBuffer: (channels, length) => ({ getChannelData: () => new Float32Array(length) }),
    createBufferSource: () => node({ buffer: null, loop: false, start() {}, stop() {}, onended: null }),
    createDelay: () => node({ delayTime: param() }),
  };
  return { ctx, started };
}

test('every track schedules audible notes ahead of time and stops cleanly', async () => {
  for (const station of Object.keys(tracks)) {
    const { ctx, started } = fakeContext();
    const stop = music(ctx, station, {});
    assert.ok(started.length > 0, station);
    const snapshot = [...started];
    stop();
    await new Promise(resolve => setTimeout(resolve, 250));
    assert.equal(started.length, snapshot.length, station);
    for (const { t, f } of snapshot) {
      assert.ok(Number.isFinite(t) && t >= 0 && t < ctx.currentTime + tracks[station].length + .5, station);
      assert.ok(f > 20 && f < 5000, `${station}: ${f}Hz`);
    }
  }
});

test('scheduler keeps queueing bars as time advances', async () => {
  const { ctx, started } = fakeContext();
  const stop = music(ctx, 'lofi', {});
  const first = started.length;
  ctx.currentTime = tracks.lofi.length * 2;
  await new Promise(resolve => setTimeout(resolve, 200));
  stop();
  assert.ok(started.length > first);
  for (const station of Object.keys(tracks)) {
    assert.ok(tracks[station].chords.length >= 4, station);
    assert.ok(tracks[station].chords.every(chord => chord.length >= 3), station);
  }
});