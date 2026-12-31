const stage = document.querySelector('#stage');
const theme = document.querySelector('#light');
const lamp = document.querySelector('#lamp');
const clock = document.querySelector('time');
const formatter = new Intl.DateTimeFormat(document.documentElement.lang, {
  timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
function updateTime() {
  const time = formatter.format(new Date());
  if (clock.textContent!==time) clock.textContent=time;
}
updateTime();
setInterval(updateTime, 10000);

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
let redraw;
function setNight(night) {
  document.body.classList.toggle('night',night);
  theme.setAttribute('aria-pressed',String(night));
  lamp.setAttribute('aria-label',night ? lamp.dataset.off : lamp.dataset.on);
  stage.querySelector('img').src = night ? '/night.webp' : '/room.webp';
  redraw?.(night);
}
try {
  if (sessionStorage.getItem('night') === 'true') setNight(true);
} catch { /* Storage can be disabled. */ }
theme.onclick = lamp.onclick = () => {
  const night = !document.body.classList.contains('night');
  setNight(night);
  try { sessionStorage.setItem('night',String(night)); } catch { /* The toggle still works. */ }
};
const canvas = document.querySelector('canvas');
if (canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  import('./room.js').then(({mountRoom})=>mountRoom(stage)).then(update => {
    redraw = update;
    redraw(document.body.classList.contains('night'));
    document.body.classList.add('ready');
  }).catch(error=>console.warn('Using room poster',error));
}
