import { renderEffect } from './effects.js';
import { music, tracks } from './music.js';

// A filtered noise bed with short, randomly timed sounds. No audio downloads.
function ambience(ctx, station, output) {
  const mix = ctx.createGain();
  mix.connect(output);
  mix.gain.setValueAtTime(0,ctx.currentTime);
  mix.gain.linearRampToValueAtTime(1,ctx.currentTime+.6);
  const noise = ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  const bed = ctx.createBufferSource();
  bed.buffer=noise;
  bed.loop=true;
  function layer(frequency, q, volume) {
    const filter=ctx.createBiquadFilter();
    filter.type='bandpass';
    filter.frequency.value=frequency;
    filter.Q.value=q;
    const gain=ctx.createGain();
    gain.gain.value=volume;
    bed.connect(filter).connect(gain).connect(mix);
    return gain.gain;
  }
  layer(250,.65,station==='birds' ? .25 : .52);
  if (station==='rain') layer(4200,.55,.15);
  const voices = station==='cafe' ? [340,490,730,1050,1540].map(f=>layer(f,6,.25)) : [];
  bed.start();

  function sound(start,end,delay,length,level,kind='sine',destination=mix) {
    const t=ctx.currentTime+delay;
    const tone=ctx.createOscillator();
    tone.type=kind;
    const envelope=ctx.createGain();
    tone.frequency.setValueAtTime(start,t);
    tone.frequency.exponentialRampToValueAtTime(end,t+length);
    envelope.gain.setValueAtTime(0,t);
    envelope.gain.linearRampToValueAtTime(level,t+Math.min(.012,length/6));
    envelope.gain.exponentialRampToValueAtTime(.0001,t+length);
    tone.connect(envelope).connect(destination);
    if (destination!==mix) tone.onended=()=>destination.disconnect();
    tone.start(t);
    tone.stop(t+length);
  }
  let timer;
  function scatter() {
    let delay=1;
    if (station==='rain') {
      for(let i=0;i<42;i++) {
        const f=380+Math.random()*2100;
        sound(f,f*1.45,Math.random(),.018+Math.random()*.05,.016+Math.random()*.04);
      }
    } else if (station==='birds') {
      const f=1800+Math.random()*2000;
      const count=2+Math.floor(Math.random()*4);
      for (let i=0;i<count;i++) {
        sound(f*(.85+Math.random()*.22),f*(1.15+Math.random()*.42),i*.18,.18,.037);
      }
      delay=1.6+Math.random()*4;
    } else {
      for (const gain of voices) gain.setTargetAtTime(.08+Math.random()*.55,ctx.currentTime,.09);
      // Short overlapping vowel-like sounds give the café a distant crowd.
      for (let i=0;i<5;i++) {
        const pitch=95+i*24+Math.random()*16;
        const vowel=ctx.createBiquadFilter();
        vowel.type='bandpass';
        vowel.frequency.value=330+Math.random()*530;
        vowel.Q.value=3;
        vowel.connect(mix);
        sound(pitch,pitch*(.82+Math.random()*.33),Math.random()*.27,.28+Math.random()*.3,.063,'sawtooth',vowel);
      }
      if (Math.random()<.075) {
        const f=900+Math.random()*600;
        for (const ratio of [1,1.67,2.39]) sound(f*ratio,f*ratio,0,.43,.053/ratio);
        sound(680,580,.12,.12,.05);
      }
      delay=.14+Math.random()*.25;
    }
    timer=setTimeout(scatter,delay*1000);
  }
  scatter();
  return () => {
    clearTimeout(timer);
    mix.gain.cancelScheduledValues(ctx.currentTime);
    mix.gain.setTargetAtTime(0,ctx.currentTime,.035);
    bed.stop(ctx.currentTime+.2);
    bed.onended=()=>mix.disconnect();
  };
}

export function setupRadio(automatic) {
  const panel=document.querySelector('#stations');
  const volume=panel.querySelector('input');
  const options=panel.querySelectorAll('[data-station]');
  const toggle=document.querySelector('#audio');
  const tune=document.querySelector('#tune');
  const error=panel.querySelector('[role=status]');
  const clips=new Map();
  let lastEffect=-1;
  let ctx, output, fade, playing;
  let station='auto', enabled=true;
  try {
    const prefs=JSON.parse(localStorage.getItem('room-radio'));
    if (prefs && [...options].some(b=>b.dataset.station===prefs.station)) {
      station=prefs.station;
      enabled=prefs.enabled!==false;
      if (Number.isFinite(prefs.volume)) volume.valueAsNumber=prefs.volume;
    }
  } catch { /* Use defaults if storage is unavailable. */ }

  function save() {
    try {
      localStorage.setItem('room-radio',JSON.stringify({station,enabled,volume:volume.valueAsNumber}));
    } catch { /* Playback also works without storage. */ }
  }
  function sync() {
    const active=enabled && !document.hidden && ctx?.state==='running' && volume.valueAsNumber>0;
    const channel=station==='auto' ? automatic : station;
    const next=active ? channel : null;
    if (playing!==next) {
      fade?.();
      output?.gain.setTargetAtTime(active ? volume.valueAsNumber/100 : 0,ctx.currentTime,.015);
      fade=active ? (tracks[channel] ? music(ctx,channel,output) : ambience(ctx,channel,output)) : null;
      playing=next;
    }
    for (const button of options) {
      const selected=button.dataset.station===station;
      button.setAttribute('aria-pressed',String(selected));
      if (button.dataset.station===channel) document.querySelector('#station-name').textContent=button.textContent;
      if (button.dataset.station===automatic) document.querySelector('#auto-name').textContent=button.textContent;
    }
    tune.querySelector('small').hidden=station!=='auto';
    toggle.title=active ? toggle.dataset.stop : toggle.dataset.start;
    toggle.setAttribute('aria-label',toggle.title);
    toggle.classList.toggle('playing',active);
    document.dispatchEvent(new Event('radiochange'));
  }
  function effect(name) {
    if (!enabled || document.hidden || !ctx || !volume.valueAsNumber) return;
    const now=ctx.currentTime;
    const cooldown=name==='turn' ? .4 : name==='in' || name==='out' ? .15 : .035;
    if (now-lastEffect<cooldown) return;
    lastEffect=now;
    if (!clips.has(name)) {
      const samples=renderEffect(name,ctx.sampleRate);
      const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);
      buffer.copyToChannel(samples,0);
      clips.set(name,buffer);
    }
    const source=ctx.createBufferSource();
    source.buffer=clips.get(name);
    source.playbackRate.value=.96+Math.random()*.08;
    source.connect(output);
    source.start();
  }
  function start() {
    if (!enabled || document.hidden) return;
    try {
      if (!ctx) {
        ctx=new AudioContext();
        output=ctx.createGain();
        output.gain.value=volume.valueAsNumber/100;
        output.connect(ctx.destination);
        ctx.onstatechange=sync;
      }
      error.hidden=true;
      if (ctx.state!=='running') ctx.resume().catch(()=>{error.hidden=false;});
      sync();
    } catch {
      error.hidden=false;
    }
  }
  function play(choice) {
    enabled=true;
    station=choice;
    if (!volume.valueAsNumber) volume.valueAsNumber=20;
    output?.gain.setTargetAtTime(volume.valueAsNumber/100,ctx.currentTime,.04);
    save();
    start();
  }
  toggle.onclick=()=>{
    if (!playing) return play(station);
    enabled=false;
    save();
    sync();
  };
  volume.oninput=()=>{
    enabled=volume.valueAsNumber>0;
    output?.gain.setTargetAtTime(volume.valueAsNumber/100,ctx.currentTime,.04);
    save();
    if (enabled) start();
    else sync();
  };
  for (const button of options) button.onclick=()=>play(button.dataset.station);

  // Browsers can leave resume() pending until a trusted user gesture.
  function unlock(event) {
    if (!enabled || playing || event.target.closest('#audio,#stations')) return;
    start();
  }
  document.addEventListener('pointerup',unlock);
  document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) sync();
    else start();
  });
  sync();
  start();
  return {
    effect, play,
    updateAuto(channel) {
      if (channel===automatic) return;
      automatic=channel;
      sync();
    },
    stop: () => { enabled=false; save(); sync(); },
    current: () => station,
    stations: [...options].map(b=>b.dataset.station),
  };
}
