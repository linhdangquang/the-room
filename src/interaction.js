import { autoStation, skyAt, weatherDetails } from './hanoi.js';
import { setupRadio } from './radio.js';
import { mountTerminal } from './terminal.js';
import { setupDesk } from './desk.js';
import { copy } from './i18n.js';
import { drawDial, handAngles } from './clock.js';
import { setupGitHub } from './github.js';

const t = copy[document.documentElement.lang === 'vi' ? 'vi' : 'en'];

const stage = document.querySelector('#stage');
const modes = document.querySelectorAll('#light button');
const lamp = document.querySelector('#lamp');
const clock = document.querySelector('#clock-button time');
const clockView = document.querySelector('#clock-view');
const dial = clockView.querySelector('canvas').getContext('2d');
if (dial) drawDial(dial);
const hands = clockView.querySelectorAll('.dial i');
const locale = document.documentElement.lang;
const timeZone = 'Asia/Ho_Chi_Minh';
const dateFormat = new Intl.DateTimeFormat(locale,{timeZone,dateStyle:'full'});
const localFormat = new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'});
const weather = document.querySelector('#weather');
let room, conditions, mode = 'auto';
try {
  const stored = sessionStorage.getItem('lighting');
  if (stored === 'day' || stored === 'night') mode = stored;
} catch { /* Storage can be disabled. */ }
const formatter = new Intl.DateTimeFormat(locale, {
  timeZone, hour: '2-digit', minute: '2-digit', second:'2-digit', hourCycle: 'h23',
});
const radio=setupRadio(autoStation(formatter.format(new Date()).slice(0,5)));
function updateTime() {
  if (document.hidden) return;
  const now=new Date();
  const full=formatter.format(now);
  const time=full.slice(0,5);
  if (clock.textContent !== time) {
    clock.textContent = time;
    updateLight();
  }
  room?.syncClock(full);
  if (clockView.open) {
    handAngles(full).forEach((angle,i)=>{hands[i].style.rotate=`${angle}rad`;});
    document.querySelector('#hanoi-time').textContent=full;
    document.querySelector('#hanoi-date').textContent=dateFormat.format(now);
    document.querySelector('#local-time').textContent=localFormat.format(now);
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
const forecast=document.querySelector('#forecast');
weather.onclick=document.querySelector('#window').onclick=()=>forecast.showModal();
forecast.querySelector('.close').onclick=()=>forecast.close();
document.querySelector('#clock-button').onclick=document.querySelector('#wall-clock').onclick=()=>{
  clockView.showModal();
  updateTime();
};
clockView.querySelector('.close').onclick=()=>clockView.close();
for (const dialog of [about,forecast,clockView,setupGitHub(t)]) {
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dialog.close();
  };
}
function updateLight() {
  const sky = skyAt(clock.textContent, mode, conditions);
  const night = sky === 'night';
  document.body.classList.toggle('night',night);
  document.body.dataset.sky=sky;
  document.body.dataset.weather=conditions?.sky ?? 'clear';
  document.querySelector('meta[name="theme-color"]').content=
    getComputedStyle(document.body).getPropertyValue('--paper').trim();
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  lamp.setAttribute('aria-label',sky === 'day' ? lamp.dataset.on : lamp.dataset.off);
  const img = stage.querySelector('img');
  const src = night ? '/night.webp' : '/room.webp';
  if (img.getAttribute('src') !== src) img.src = src;
  room?.redraw(sky, conditions?.sky);
  radio.updateAuto(autoStation(clock.textContent,conditions));
}
function chooseMode(value) {
  mode = value;
  updateLight();
  try { sessionStorage.setItem('lighting',mode); } catch { /* The toggle still works. */ }
}
for (const button of modes) button.onclick = () => chooseMode(button.dataset.mode);
lamp.onclick = () => chooseMode(skyAt(clock.textContent,mode,conditions) === 'day' ? 'night' : 'day');

const observation=document.querySelector('#observation');
const retry=document.querySelector('#retry');
const failure=document.querySelector('#weather-error');
const refreshInterval=15*60*1000;
let lastCheck=0;
async function updateWeather() {
  if (document.hidden || retry.disabled) return;
  lastCheck=Date.now();
  retry.disabled=true;
  retry.textContent=retry.dataset.loading;
  failure.hidden=true;
  try {
    const params=new URLSearchParams({
      latitude:'21.0285',longitude:'105.8542',timezone:'Asia/Ho_Chi_Minh',
      current:'temperature_2m,weather_code,apparent_temperature,relative_humidity_2m,wind_speed_10m',
      daily:'sunrise,sunset',forecast_days:'1',
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: AbortSignal.timeout(8000), referrerPolicy: 'no-referrer',
    });
    conditions = response.ok ? weatherDetails(await response.json()) : null;
  } catch {
    conditions = null;
  }
  retry.disabled=false;
  retry.textContent=retry.dataset.retry;
  retry.hidden=failure.hidden=!!conditions;
  weather.hidden=observation.hidden=!conditions;
  if (conditions) {
    const label = JSON.parse(weather.dataset.labels)[conditions.sky];
    const temp = `${conditions.temperature}°C`;
    const summary = weather.querySelector('span');
    summary.dataset.temp = temp;
    summary.textContent = weather.title = `${label} · ${temp}`;
    observation.querySelector('strong').textContent=temp;
    const feels=Number.isFinite(conditions.feels) ? ` · ${observation.dataset.feels} ${Math.round(conditions.feels)}°C` : '';
    observation.querySelector('p').textContent=label+feels;
    for (const field of observation.querySelectorAll('[data-field]')) {
      const name=field.dataset.field;
      const value=conditions[name];
      if (name==='sunrise'||name==='sunset') field.textContent=value || '—';
      else field.textContent=Number.isFinite(value) ? Math.round(value)+(name==='wind'?' km/h':'%') : '—';
    }
  }
  updateLight();
}
retry.onclick=updateWeather;
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) return;
  updateTime();
  if (Date.now()-lastCheck>=refreshInterval) updateWeather();
});
updateTime();
updateWeather();
function tick() {
  setTimeout(()=>{
    updateTime();
    tick();
  }, 1000-Date.now()%1000);
}
tick();
setInterval(updateWeather, refreshInterval);
const effect=radio.effect;
document.addEventListener('click',event=>{
  const control=event.target.closest('a,button');
  if (!control || control.matches('#in,#out,#reset,.close,#chair,#stand')) return;
  if (control.matches('[href="#about"]')) effect('paper');
  else if (control.matches('#lamp,[data-mode]')) effect('switch');
  else if (control.id==='cat') effect('cat');
  else if (control.matches('#tune,#radio,[data-station]')) effect('tune');
  else effect('tap');
});
about.addEventListener('close',()=>effect('paper'));
forecast.addEventListener('close',()=>effect('tap'));

// POV terminal: sit at the desk and drive the room with commands.
const terminal=document.querySelector('#terminal');
const openUrl=url=>window.open(url,'_blank','noopener');
const commands={
  focus:()=>showApp('focus'),
  pairs:()=>showApp('pairs'),
  help:(arg,print)=>print(Object.entries(t.termCommands).map(([k,v])=>k.padEnd(9)+v).join('\n'),'dim'),
  about:(arg,print)=>print(about.querySelector('p').textContent),
  github:(arg,print)=>{print('github.com/linhdangquang');openUrl('https://github.com/linhdangquang');},
  linkedin:(arg,print)=>{print('linkedin.com/in/linhdangquang');openUrl('https://www.linkedin.com/in/linhdangquang/');},
  weather:(arg,print)=>{
    if(!conditions) return print(t.offline,'err');
    const label=JSON.parse(weather.dataset.labels)[conditions.sky];
    print(`${label} · ${conditions.temperature}°C`);
    if (Number.isFinite(conditions.humidity) && Number.isFinite(conditions.wind))
      print(`${t.humidity} ${Math.round(conditions.humidity)}% · ${t.wind} ${Math.round(conditions.wind)} km/h`,'dim');
    if (conditions.sunrise && conditions.sunset)
      print(`${t.sunrise} ${conditions.sunrise} · ${t.sunset} ${conditions.sunset}`,'dim');
  },
  radio:(arg,print)=>{
    if(arg==='off'){radio.stop();return print('radio off','dim');}
    if(radio.stations.includes(arg)){radio.play(arg);return print('radio '+arg,'dim');}
    print('radio <'+radio.stations.join('|')+'|off>','err');
  },
  light:(arg,print)=>{
    if(['day','night','auto'].includes(arg)){chooseMode(arg);return print('light '+arg,'dim');}
    print('light <day|night|auto>','err');
  },
  pet:(arg,print)=>{document.querySelector('#cat').click();print('♥');},
  date:(arg,print)=>print(clock.textContent+' — '+t.city),
  whoami:(arg,print)=>print('guest@dqlinh.dev'),
  clear:(arg,print)=>terminal.querySelector('#term-log').replaceChildren(),
  exit:()=>terminal.close(),
  stand:()=>terminal.close(),
};
const term=mountTerminal(terminal,{commands,welcome:t.termWelcome,unknown:t.termUnknown});
const showApp=setupDesk(terminal,t,radio,term);
function sit(app) {
  const open=()=>{terminal.showModal();showApp(app);};
  if (room) room.enterPOV(open);
  else open();
}
document.querySelector('#chair').onclick=()=>sit('shell');
document.querySelector('#timer-chip').onclick=()=>sit('focus');
document.querySelector('#stand').onclick=()=>terminal.close();
terminal.addEventListener('close',()=>room?.exitPOV());

const canvas = stage.querySelector('canvas');
if (canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  import('./room.js').then(({mountRoom})=>mountRoom(stage,effect)).then(api => {
    room = api;
    updateTime();
    updateLight();
    document.body.classList.add('ready');
  }).catch(error=>console.warn('Using room poster',error));
}
