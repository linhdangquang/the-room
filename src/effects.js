// Short, mono effects. Frequencies sweep continuously so the controls don't play notes.
const effects = {
  tap:    [.055, 820, 240, .16],
  switch: [.11, 1300, 380, .28],
  paper:  [.26, 0, 0, .24],
  turn:   [.13, 0, 0, .12],
  in:     [.09, 310, 680, .085],
  out:    [.09, 580, 240, .085],
  reset:  [.16, 740, 175, .12],
  tune:   [.085, 960, 420, .13],
  cat:    [.52, 0, 0, .15],
  sit:    [.3, 0, 0, .2],
  purr:   [.95, 0, 0, .14],
};

export function renderEffect(name, rate) {
  const [duration, start, end, level] = effects[name];
  const samples = new Float32Array(Math.ceil(rate * duration));
  let phase = 0, noise = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const u = i / samples.length;
    const hiss = Math.random() * 2 - 1;
    noise += .22 * (hiss - noise);
    let value;
    if (name === 'cat') {
      const pitch = 370 + 205 * Math.sin(Math.PI * u ** .65) - 105 * u;
      phase += 2 * Math.PI * pitch / rate;
      const voice = Math.sin(phase) + .34 * Math.sin(phase * 2) + .13 * Math.sin(phase * 3);
      value = voice * Math.sin(Math.PI * u) * (.78 + .08 * Math.sin(147 * t));
    } else if (name === 'purr') {
      phase += 2 * Math.PI * 70 / rate;
      value = (Math.sin(phase) + .4 * Math.sin(phase * 2)) * (.55 + .45 * Math.sin(2 * Math.PI * 26 * t)) * Math.sin(Math.PI * u) * .5 + noise * .06 * Math.sin(Math.PI * u);
    } else if (name === 'sit') {
      value = noise * Math.sin(Math.PI * u) * (.4 + .6 * u);
    } else if (name === 'paper' || name === 'turn') {
      const flutter = .74 + .26 * Math.sin(95 * t);
      value = (noise + .15 * hiss) * Math.sin(Math.PI * u) * flutter;
    } else {
      const age = name === 'switch' && t >= .047 ? t - .047 : t;
      phase += 2 * Math.PI * (start + (end - start) * u) / rate;
      const attack = Math.min(1, age / .002);
      const impact = name === 'switch' || name === 'tap' || name === 'tune';
      value = (Math.sin(phase) + (impact ? .65 * hiss : 0)) * attack * Math.exp(-age * (impact ? 115 : 29));
    }
    samples[i] = level * value * Math.min(1, (duration - t) / .008);
  }
  return samples;
}
