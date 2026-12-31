import { skyAt, weatherAt } from './hanoi.js';
import { setupRadio } from './radio.js';

const stage = document.querySelector('#stage');
const modes = document.querySelectorAll('#light button');
const lamp = document.querySelector('#lamp');
const clock = document.querySelector('time');
const weather = document.querySelector('#weather');
let redraw, conditions, mode = 'auto';
try {
  const stored = sessionStorage.getItem('lighting');
  if (stored === 'day' || stored === 'night') mode = stored;
} catch { /* Storage can be disabled. */ }
const formatter = new Intl.DateTimeFormat(document.documentElement.lang, {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
function updateTime() {
  const time = formatter.format(new Date());
  if (clock.textContent !== time) {
    clock.textContent = time;
    updateLight();
  }
}

const about = document.querySelector('#about');
if (location.hash === '#about') about.showModal();
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.onclick = e => {
    e.preventDefault();
    if (link.hash === '#about') about.showModal();
    else about.close();
  };
});
about.onclick = e => {
  if (e.target !== about) return;
  const rect = about.getBoundingClientRect();
  if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) about.close();
};
function updateLight() {
  const sky = skyAt(clock.textContent, mode);
  const night = sky === 'night';
  document.body.classList.toggle('night',night);
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  lamp.setAttribute('aria-label',sky === 'day' ? lamp.dataset.on : lamp.dataset.off);
  const img = stage.querySelector('img');
  const src = night ? '/night.webp' : '/room.webp';
  if (img.getAttribute('src') !== src) img.src = src;
  redraw?.(sky, conditions?.sky);
}
function chooseMode(value) {
  mode = value;
  updateLight();
  try { sessionStorage.setItem('lighting',mode); } catch { /* The toggle still works. */ }
}
for (const button of modes) button.onclick = () => chooseMode(button.dataset.mode);
lamp.onclick = () => chooseMode(skyAt(clock.textContent,mode) === 'day' ? 'night' : 'day');

async function updateWeather() {
  if (document.hidden) return;
  try {
    const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current=temperature_2m,weather_code', {
      signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer',
    });
    conditions = response.ok ? weatherAt((await response.json()).current) : null;
  } catch {
    conditions = null;
  }
  weather.hidden = !conditions;
  if (conditions) {
    const label = JSON.parse(weather.dataset.labels)[conditions.sky];
    const temp = `${conditions.temperature}°C`;
    const summary = weather.querySelector('span');
    summary.dataset.temp = temp;
    summary.textContent = weather.title = `${label} · ${temp}`;
  }
  updateLight();
}
updateTime();
updateWeather();
setInterval(updateTime, 10000);
setInterval(updateWeather, 15*60*1000);
const effect=setupRadio();
document.addEventListener('click',event=>{
  const control=event.target.closest('a,button');
  if (!control || control.matches('#in,#out,#reset,.close')) return;
  if (control.matches('[href="#about"]')) effect('paper');
  else if (control.matches('#lamp,[data-mode]')) effect('switch');
  else if (control.id==='cat') effect('cat');
  else if (control.matches('#tune,#radio,[data-station]')) effect('tune');
  else effect('tap');
});
about.addEventListener('close',()=>effect('paper'));
const canvas = document.querySelector('canvas');
if (canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  import('./room.js').then(({mountRoom})=>mountRoom(stage,effect)).then(update => {
    redraw = update;
    updateLight();
    document.body.classList.add('ready');
  }).catch(error=>console.warn('Using room poster',error));
}
