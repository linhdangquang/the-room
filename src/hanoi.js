export function skyAt(time, mode) {
  if (mode === 'day' || mode === 'night') return mode;
  const hour = Number(time.slice(0, 2));
  if (hour < 5 || hour >= 19) return 'night';
  if (hour < 7 || hour >= 17) return 'twilight';
  return 'day';
}

export function weatherAt(current) {
  const code = current?.weather_code;
  const temperature = current?.temperature_2m;
  if (!Number.isInteger(code) || !Number.isFinite(temperature)) return null;
  const groups = {
    clear: [0,1], cloudy: [2,3], fog: [45,48],
    rain: [51,53,55,56,57,61,63,65,66,67,80,81,82],
    snow: [71,73,75,77,85,86], storm: [95,96,99],
  };
  const sky = Object.keys(groups).find(key=>groups[key].includes(code));
  return sky ? { sky, temperature: Math.round(temperature) } : null;
}
