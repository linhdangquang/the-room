export function formatTime(seconds) {
  return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}

export function makeDeck() {
  const faces=[...'★☀☂◆♥♫'];
  const deck=[...faces,...faces];
  for (let i=deck.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}

function setupPairs(root,t) {
  const cards=root.querySelector('#cards');
  const score=root.querySelector('#score');
  let pending;
  function deal() {
    clearTimeout(pending);
    pending=null;
    let first, moves=0, matched=0;
    score.textContent=`${t.moves}: 0`;
    const deck=makeDeck();
    deck.forEach((face,i)=>{
      const button=cards.children[i];
      button.disabled=false;
      function flip(up) {
        button.textContent=up ? face : '?';
        button.setAttribute('aria-label',`${t.card} ${i+1}${up ? ': '+face : ''}`);
      }
      flip(false);
      button.onclick=()=>{
        if (pending || first?.button===button) return;
        flip(true);
        if (!first) {
          first={button,face,flip};
          return;
        }
        moves++;
        if (face===first.face) {
          first.button.disabled=button.disabled=true;
          first=null;
          matched+=2;
        } else {
          pending=setTimeout(()=>{
            flip(false);
            first.flip(false);
            first=pending=null;
          },720);
        }
        score.textContent=`${matched===deck.length ? t.done+' · ' : ''}${t.moves}: ${moves}`;
      };
    });
  }
  root.querySelector('#shuffle').onclick=deal;
  deal();
}

function setupTimer(root,t,radio) {
  const chip=document.querySelector('#timer-chip');
  const output=root.querySelector('#countdown');
  const run=root.querySelector('#run');
  const modes=root.querySelectorAll('[data-minutes]');
  let minutes=25, left=1500, deadline=0, interval;
  const title=document.title;
  try {
    const saved=JSON.parse(sessionStorage.getItem('room-focus'));
    if ([5,25].includes(saved?.minutes) && Number.isInteger(saved.left) &&
        saved.left>=0 && saved.left<=saved.minutes*60 && Number.isFinite(saved.deadline) &&
        saved.deadline>=0 && saved.deadline<=Date.now()+saved.minutes*60000) {
      ({minutes,left,deadline}=saved);
    }
  } catch { /* The timer also works without storage. */ }
  function save() {
    try { sessionStorage.setItem('room-focus',JSON.stringify({minutes,left,deadline})); } catch {}
  }
  function update() {
    if (deadline) {
      left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      if (!left) {
        clearInterval(interval);
        deadline=0;
        save();
        radio.effect('reset');
      }
    }
    const time=formatTime(left);
    const label=minutes===25 ? t.focus : t.rest;
    const idle=!deadline && left===minutes*60;
    chip.hidden=idle;
    chip.textContent=`${label} · ${left ? time : t.done}`;
    document.title=idle ? title : `${chip.textContent} — dqlinh.dev`;
    output.textContent=left ? time : t.done;
    run.textContent=deadline ? t.hold : idle || !left ? t.begin : t.resume;
    for(const button of modes) button.setAttribute('aria-pressed',String(Number(button.dataset.minutes)===minutes));
  }
  function reset() {
    clearInterval(interval);
    deadline=0;
    left=minutes*60;
    save();
    update();
  }
  run.onclick=()=>{
    if (deadline) {
      update();
      clearInterval(interval);
      deadline=0;
    } else {
      if (!left) left=minutes*60;
      deadline=Date.now()+left*1000;
      interval=setInterval(update,1000);
    }
    save();
    update();
  };
  for (const button of modes) button.onclick=()=>{
    const next=Number(button.dataset.minutes);
    if (minutes===next) return;
    minutes=next;
    reset();
  };
  root.querySelector('#restart').onclick=reset;
  document.addEventListener('visibilitychange',update);
  if (deadline) interval=setInterval(update,1000);
  update();
}

export function setupDesk(root,t,radio,term) {
  const buttons=root.querySelectorAll('[data-app]');
  const channels=root.querySelectorAll('[data-channel]');
  const volume=root.querySelector('#desk-volume');
  const mainVolume=document.querySelector('#stations input');
  function syncAudio() {
    volume.value=mainVolume.value;
    const playing=document.querySelector('#audio').classList.contains('playing');
    for (const btn of channels) btn.setAttribute('aria-pressed',String(playing && radio.current()===btn.dataset.channel));
  }
  for (const btn of channels) btn.onclick=()=>radio.play(btn.dataset.channel);
  root.querySelector('#silence').onclick=radio.stop;
  volume.oninput=()=>{
    mainVolume.value=volume.value;
    mainVolume.dispatchEvent(new Event('input'));
  };
  document.addEventListener('radiochange',syncAudio);
  setupPairs(root,t);
  setupTimer(root,t,radio);
  function show(app) {
    for (const pane of root.querySelectorAll('[data-pane]')) pane.hidden=pane.dataset.pane!==app;
    for (const btn of buttons) btn.setAttribute('aria-pressed',String(btn.dataset.app===app));
    if(app==='shell') term.focus();
    if(app==='music') syncAudio();
  }
  for(const button of buttons) button.onclick=()=>show(button.dataset.app);
  return show;
}
