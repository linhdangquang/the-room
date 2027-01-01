function minutes(time) {
  const [h,m]=time.split(':').map(Number);
  return h*60+m;
}

export function skyAt(time, mode, daylight) {
  if (mode === 'day' || mode === 'night') return mode;
  const now=minutes(time);
  const rise=minutes(daylight?.sunrise ?? '06:00');
  const set=minutes(daylight?.sunset ?? '18:00');
  if (now < rise-60 || now >= set+60) return 'night';
  if (now < rise+60 || now >= set-60) return 'twilight';
  return 'day';
}

export function autoStation(time, conditions) {
  if (conditions?.sky === 'rain' || conditions?.sky === 'storm') return 'rain';
  const period = skyAt(time, 'auto', conditions);
  if (period === 'night') return 'ambient';
  if (minutes(time) < 10*60) return 'acoustic';
  return period === 'twilight' ? 'synthwave' : 'lofi';
}

export function weatherDetails({current,daily} = {}) {
  const observation=weatherAt(current);
  if (!observation) return null;
  const localTime=value=>typeof value==='string' && /T([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value.slice(-5) : null;
  const sunrise=localTime(daily?.sunrise?.[0]);
  const sunset=localTime(daily?.sunset?.[0]);
  return {
    ...observation,
    humidity:current.relative_humidity_2m,
    wind:current.wind_speed_10m,
    feels:current.apparent_temperature,
    sunrise, sunset,
  };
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
