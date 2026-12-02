// Mouse and keyboard, turned into commands for main.js. The mouse clicks what it is over (a bed,
// the well, a tool, a seed row, a buy or sell button, Sleep); the keyboard moves a cursor over the
// beds (WASD or arrows) and uses the tool in hand with Space. 1-4 pick a tool, Q/E step through
// the seeds, F sells the basket, Enter sleeps, M mutes.
import { hitTest } from './view/layout.js';

const MOVES = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

export function createInput(canvas, toScreen) {
  const queue = [];
  const state = { pointer: null, hover: null, keyboard: false };

  window.addEventListener('keydown', (e) => {
    if (e.repeat && !MOVES[e.code]) return;
    const m = MOVES[e.code];
    if (m) {
      e.preventDefault();
      state.keyboard = true;
      queue.push({ type: 'move', dx: m[0], dy: m[1] });
    } else if (e.code === 'Space') {
      e.preventDefault();
      state.keyboard = true;
      queue.push({ type: 'use' });
    } else if (e.code === 'Enter') queue.push({ type: 'confirm' });
    else if (/^Digit[1-4]$/.test(e.code)) queue.push({ type: 'tool', index: Number(e.code.slice(5)) - 1 });
    else if (e.code === 'KeyQ') queue.push({ type: 'seedStep', dir: -1 });
    else if (e.code === 'KeyE') queue.push({ type: 'seedStep', dir: 1 });
    else if (e.code === 'KeyF') queue.push({ type: 'sellAll' });
    else if (e.code === 'KeyR') queue.push({ type: 'refill' });
    else if (e.code === 'KeyM') queue.push({ type: 'mute' });
    queue.push({ type: 'any' });
  });

  const track = (e) => {
    state.pointer = toScreen(e.clientX, e.clientY);
    state.hover = hitTest(state.pointer.x, state.pointer.y);
    state.keyboard = false;
  };
  canvas.addEventListener('pointermove', track);
  canvas.addEventListener('pointerleave', () => {
    state.pointer = null;
    state.hover = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    track(e);
    queue.push({ type: 'click', target: state.hover });
    queue.push({ type: 'any' });
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    state,
    /** The commands since the last frame, oldest first. */
    drain() {
      return queue.splice(0, queue.length);
    },
  };
}
