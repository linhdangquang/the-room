import { createFlower } from './flower';

export function mountFlower(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { antialias: true });
  if (!gl) return;

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionPreference.matches;
  const orientation = stage.querySelector('output')!;
  const playback = stage.querySelector<HTMLButtonElement>('.playback')!;
  const step = Math.PI / 6;
  const spinSpeed = 2 * Math.PI / 14000;
  let playing = !reducedMotion;
  let resumeTimer = 0;
  let draw: (spin: number, tilt: number) => void;
  let spin = 0, tilt = 0, targetSpin = 0, targetTilt = 0;
  let frame = 0, diameter = 0, lastFrame = 0;
  let drag: { pointerId: number; x: number; y: number; hub: boolean } | undefined;

  function requestFrame() {
    if (!frame && stage.classList.contains('ready')) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(render);
    }
  }

  function setPlaying(enabled: boolean) {
    playing = enabled;
    playback.classList.toggle('paused', !playing);
    playback.title = playing ? 'Pause rotation' : 'Start rotation';
    playback.setAttribute('aria-label', playback.title);
    clearTimeout(resumeTimer);
    resumeTimer = 0;
    if (playing) requestFrame();
  }

  function holdPose() {
    clearTimeout(resumeTimer);
    resumeTimer = 0;
    if (!playing || drag) return;
    resumeTimer = window.setTimeout(() => {
      resumeTimer = 0;
      requestFrame();
    }, 2200);
  }

  function render(now: number) {
    const delta = Math.max(0, now - lastFrame);
    const ease = reducedMotion || drag ? 1 : 1 - Math.exp(-delta / 75);
    lastFrame = now;
    const spinning = playing && !drag && !resumeTimer;
    if (spinning) {
      // Cap elapsed time so returning to a backgrounded tab never skips a turn.
      const turn = Math.min(delta, 150) * spinSpeed;
      spin += turn;
      targetSpin += turn;
    }
    spin += (targetSpin - spin) * ease;
    tilt += (targetTilt - tilt) * ease;
    if (Math.abs(targetSpin - spin) + Math.abs(targetTilt - tilt) < .001) {
      spin = targetSpin;
      tilt = targetTilt;
    }
    draw(spin, tilt);
    frame = spinning || spin !== targetSpin || tilt !== targetTilt
      ? requestAnimationFrame(render) : 0;
  }

  function announceOrientation() {
    const degrees = (angle: number) => Math.round(angle * 180 / Math.PI) % 360;
    orientation.value = `Rotation: ${degrees(targetSpin)}°. Tilt: ${degrees(targetTilt)}°.`;
  }

  function rotate(turn: number, lean = 0) {
    targetSpin += turn;
    targetTilt = Math.max(-step, Math.min(step, targetTilt + lean));
    if (!drag) {
      announceOrientation();
      holdPose();
    }
    requestFrame();
  }

  function reset() {
    // Take the short way home, even after several complete turns.
    rotate(-targetSpin, -targetTilt);
    spin = Math.atan2(Math.sin(spin), Math.cos(spin));
  }

  function fromCenter(event: PointerEvent) {
    const box = stage.getBoundingClientRect();
    return { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 };
  }

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !stage.classList.contains('ready')) return;
    if (event.target instanceof Element && event.target.closest('button')) return;
    stage.setPointerCapture(event.pointerId);
    const { x, y } = fromCenter(event);
    drag = { pointerId: event.pointerId, x, y, hub: Math.hypot(x, y) < diameter * .1 };
    holdPose();
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.pointerId !== event.pointerId) return;
    const { x, y } = fromCenter(event);
    if (drag.hub) {
      // An angle is unstable near the axis. Slide the hub to spin or tilt.
      rotate((x - drag.x) * 2 * Math.PI / diameter, (y - drag.y) * Math.PI / diameter);
    } else if (Math.hypot(x, y) > diameter * .05 && Math.hypot(drag.x, drag.y) > diameter * .05) {
      // Signed angle between successive pointer positions, including across ±π.
      rotate(Math.atan2(drag.x * y - drag.y * x, drag.x * x + drag.y * y));
    }
    drag.x = x;
    drag.y = y;
  });
  stage.addEventListener('lostpointercapture', event => {
    if (drag?.pointerId !== event.pointerId) return;
    drag = undefined;
    stage.classList.remove('dragging');
    announceOrientation();
    holdPose();
  });

  playback.addEventListener('click', () => setPlaying(!playing));
  motionPreference.addEventListener('change', event => {
    reducedMotion = event.matches;
    setPlaying(!reducedMotion);
  });
  stage.querySelector('.left')!.addEventListener('click', () => rotate(-step));
  stage.querySelector('.right')!.addEventListener('click', () => rotate(step));
  stage.querySelector('.reset')!.addEventListener('click', reset);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || !stage.classList.contains('ready')) return;
    switch (event.key) {
      case 'ArrowLeft': rotate(-step); break;
      case 'ArrowRight': rotate(step); break;
      case 'ArrowUp': rotate(0, -step / 3); break;
      case 'ArrowDown': rotate(0, step / 3); break;
      case 'Home': reset(); break;
      default: return;
    }
    event.preventDefault();
  });

  function resize([{ contentRect }]: ResizeObserverEntry[]) {
    diameter = Math.max(1, contentRect.width);
    const size = Math.min(2048, Math.round(diameter * devicePixelRatio));
    canvas.width = canvas.height = size;
    draw(spin, tilt);
    stage.classList.add('ready');
    if (playing) requestFrame();
  }

  const observer = new ResizeObserver(resize);
  const start = () => {
    try {
      draw = createFlower(gl);
      observer.observe(canvas);
    } catch (error) {
      console.warn('Unable to render the glass flower.', error);
    }
  };
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    observer.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(resumeTimer);
    resumeTimer = 0;
    frame = 0;
    drag = undefined;
    stage.classList.remove('ready', 'dragging');
  });
  canvas.addEventListener('webglcontextrestored', start);
  setPlaying(playing);
  start();
}
