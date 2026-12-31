// Original generative tracks, synthesized live like ambience(). No audio downloads.
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

// Each track loops a chord progression; bar() composes one bar at absolute time t.
export const tracks = {
  lofi: {
    length: 4 * 60 / 74,
    chords: [[50,53,57,60,64],[43,50,53,59,64],[48,52,55,59,62],[45,48,52,55,59]],
    bar(k, t, i, chord) {
      const b = this.length / 4;
      for (const beat of [0, 2.5])
        chord.forEach((m, j) => k.note(t + beat * b + j * .02, m, b * 2.1, .045, 'triangle', 1500, .025));
      k.note(t, chord[0] - 12, b * 1.6, .12, 'sine', 0, .02);
      k.note(t + 2.5 * b, chord[0] - 12, b * .8, .09, 'sine', 0, .02);
      k.kick(t, .16); k.kick(t + 2.5 * b, .12);
      k.hit(t + b, .07, 1900, .16); k.hit(t + 3 * b, .07, 1900, .16);
      for (let e = 0; e < 8; e++) {
        if (e === 6 && Math.random() < .4) continue;
        // Swung offbeat 8ths on the hats.
        k.hit(t + e * b / 2 + (e % 2 ? b * .08 : 0), .014 + Math.random() * .014, 7000, .04, 'highpass');
      }
      if (Math.random() < .3) k.hit(t + Math.random() * this.length, .03, 3000, .01);
      if (Math.random() < .55)
        k.note(t + pick([1, 1.5, 2, 3.5]) * b, pick(chord) + 12, b * pick([.75, 1.5]), .05, 'sine', 2600, .015);
    },
  },
  ambient: {
    length: 7,
    chords: [[48,52,55,59,62],[45,48,52,55,59],[41,45,48,52,57],[43,47,50,55,57]],
    bar(k, t, i, chord) {
      // Pads overlap into the next bar for a seamless crossfade.
      chord.forEach((m, j) => k.note(t + j * .35, m, this.length + 2.5, .032, 'triangle', 950, 2.4));
      k.note(t, chord[0] - 12, this.length + 2, .05, 'sine', 0, 2);
      const count = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < count; j++)
        k.note(t + .5 + Math.random() * (this.length - 1), pick(chord) + pick([12, 24]), 3 + Math.random() * 2, .05, 'sine', 3200, .006);
    },
  },
  synthwave: {
    length: 4 * 60 / 104,
    chords: [[45,48,52],[41,45,48],[48,52,55],[43,47,50]],
    bar(k, t, i, chord) {
      const b = this.length / 4, root = chord[0];
      for (let e = 0; e < 8; e++) k.note(t + e * b / 2, root + (e % 2 ? 12 : 0), b * .42, .085, 'sawtooth', 650, .006);
      for (let s = 0; s < 16; s++) k.note(t + s * b / 4, chord[s % 3] + 12, b * .2, .03, 'square', 2600, .004, k.echo);
      chord.forEach(m => k.note(t, m + 12, this.length, .018, 'sawtooth', 1300, .5));
      for (let beat = 0; beat < 4; beat++) k.kick(t + beat * b, .17);
      k.hit(t + b, .08, 1800, .18); k.hit(t + 3 * b, .08, 1800, .18);
      for (let e = 0; e < 8; e++) k.hit(t + e * b / 2, .02, 8000, .035, 'highpass');
    },
  },
  acoustic: {
    length: 4 * 60 / 82,
    chords: [[43,47,50,55],[40,47,52,55],[48,52,55,60],[38,45,50,54]],
    bar(k, t, i, chord) {
      const b = this.length / 4;
      [0,1,2,3,2,3,1,2].forEach((p, e) =>
        k.note(t + e * b / 2 + Math.random() * .012, chord[p], b * 1.3, .075, 'triangle', 2300, .004));
      k.note(t, chord[0] - 12, b * 1.8, .1, 'triangle', 400, .006);
      if (Math.random() < .4)
        k.note(t + pick([2, 2.5, 3]) * b, pick(chord) + 12, b * 1.6, .05, 'triangle', 2600, .005);
    },
  },
};

export function music(ctx, station, output) {
  const track = tracks[station];
  const mix = ctx.createGain();
  mix.connect(output);
  mix.gain.setValueAtTime(0, ctx.currentTime);
  mix.gain.linearRampToValueAtTime(1, ctx.currentTime + .8);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  function note(t, midi, dur, level, type = 'sine', cutoff = 0, attack = .01, dest = mix) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = hz(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    if (attack > .5) env.gain.linearRampToValueAtTime(0, t + dur);
    else env.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let head = osc;
    if (cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      osc.connect(filter);
      head = filter;
    }
    head.connect(env).connect(dest);
    osc.start(t);
    osc.stop(t + dur + .05);
    osc.onended = () => env.disconnect();
  }
  function hit(t, level, freq, dur, type = 'bandpass') {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = 1.2;
    const env = ctx.createGain();
    env.gain.setValueAtTime(level, t);
    env.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(filter).connect(env).connect(mix);
    src.start(t, Math.random() * 1.5, dur + .02);
    src.onended = () => env.disconnect();
  }
  function kick(t, level) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + .11);
    const env = ctx.createGain();
    env.gain.setValueAtTime(level, t);
    env.gain.exponentialRampToValueAtTime(.0001, t + .24);
    osc.connect(env).connect(mix);
    osc.start(t);
    osc.stop(t + .26);
    osc.onended = () => env.disconnect();
  }
  const kit = { note, hit, kick };
  let bed;
  if (station === 'synthwave') {
    // Feedback delay gives the arpeggio its retro echo.
    kit.echo = ctx.createGain();
    kit.echo.connect(mix);
    const delay = ctx.createDelay(1);
    delay.delayTime.value = .29;
    const feedback = ctx.createGain();
    feedback.gain.value = .3;
    kit.echo.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(mix);
  }
  if (station === 'lofi') {
    bed = ctx.createBufferSource();
    bed.buffer = noise;
    bed.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 3800;
    const gain = ctx.createGain();
    gain.gain.value = .012;
    bed.connect(filter).connect(gain).connect(mix);
    bed.start();
  }

  // Lookahead scheduler: keep ~half a second of music queued at all times.
  let next = ctx.currentTime + .12, i = 0, timer;
  function tick() {
    while (next < ctx.currentTime + .45) {
      track.bar(kit, next, i, track.chords[i % track.chords.length]);
      next += track.length;
      i++;
    }
    timer = setTimeout(tick, 120);
  }
  tick();
  return () => {
    clearTimeout(timer);
    mix.gain.cancelScheduledValues(ctx.currentTime);
    mix.gain.setTargetAtTime(0, ctx.currentTime, .05);
    bed?.stop(ctx.currentTime + .5);
    setTimeout(() => mix.disconnect(), 450);
  };
}