// Boot and the frame loop. Commands from input.js act on the game at once (each answer is drawn in
// the same frame), the game's events feed the sound and the sparkle, and four screens take turns:
// the title, the day, the night between days (1.6 s, then the morning report), and the season's
// end, from which Enter or a click starts a new summer.
//
// ?seed=N fixes the summer's weather and market. ?shot=midsummer|early|morning|end (with &seed=N)
// stages that scene instead of running the loop, paints it, and leaves the frame as a PNG data URL
// on <body data-frame> with window.__shotReady set, for the screenshot script.
import { BEST_KEY, PLOT } from './config.js';
import { PHASE_END, TOOLS, buy, createGame, cycleSeed, refillCan, score, selectSeed, selectTool, sell, sleep, useAt, wake } from './game.js';
import { weatherOn } from './season.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './view/renderer.js';
import { createEffects, react, stepEffects } from './view/effects.js';
import { describeBed } from './view/garden.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const NIGHT_SECONDS = 1.6;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const fixedSeed = params.has('seed') ? Number(params.get('seed')) >>> 0 : null;
const renderer = createRenderer(canvas);

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(v) {
  try {
    localStorage.setItem(BEST_KEY, String(v));
  } catch {
    // no storage: the best lasts this visit
  }
}

const shot = params.get('shot');
if (shot) {
  const { game, view, events } = stageShot(shot, fixedSeed ?? 7);
  const fx = createEffects();
  react(fx, events);
  stepEffects(fx, 0.12);
  fx.pour = Math.max(fx.pour, events.length ? 0.8 : 0);
  renderer.draw(game, view, fx);
  requestAnimationFrame(() => {
    renderer.draw(game, view, fx);
    document.body.dataset.frame = canvas.toDataURL('image/png');
    window.__shotReady = true;
  });
} else run();

function run() {
  const input = createInput(canvas, renderer.toScreen);
  const sound = createSound();
  const fx = createEffects();
  let game = createGame(fixedSeed ?? ((Date.now() ^ (Math.random() * 1e9)) >>> 0));
  const view = { screen: SCREEN_TITLE, time: 0, morning: 0, nightK: 0, lastNight: null, cursorOn: false, pointer: null, hover: null, statusLine: '', best: loadBest(), newBest: false, messageT: 0 };
  let last = performance.now();

  const announce = (msg) => {
    if (msg && status.textContent !== msg) status.textContent = msg;
  };

  function newSeason() {
    game = createGame(fixedSeed ?? ((Date.now() ^ (Math.random() * 1e9)) >>> 0));
    view.screen = SCREEN_PLAY;
    view.newBest = false;
    view.morning = 0;
    announce(game.report[0]);
  }

  function goToSleep() {
    view.lastNight = weatherOn(game.season, game.day);
    sleep(game);
    if (game.phase === PHASE_END) {
      view.screen = SCREEN_END;
      const final = score(game);
      if (final > view.best) {
        view.best = final;
        view.newBest = true;
        saveBest(final);
      }
      announce(`The season is over. Final score ${final}.`);
    } else {
      view.screen = SCREEN_NIGHT;
      view.nightK = 0;
    }
  }

  function command(c) {
    if (c.type === 'any') return sound.start();
    if (c.type === 'mute') return sound.toggle();
    if (view.screen === SCREEN_TITLE || view.screen === SCREEN_END) {
      if (c.type === 'confirm' || c.type === 'click') newSeason();
      return;
    }
    if (view.screen !== SCREEN_PLAY) return;
    // the morning report goes at the first touch, and that touch still counts
    view.morning = Math.min(view.morning, 0.3);
    let msg = '';
    switch (c.type) {
      case 'move': {
        view.cursorOn = true;
        const col = Math.max(0, Math.min(PLOT.cols - 1, game.cursor.col + c.dx));
        const row = Math.max(0, Math.min(PLOT.rows - 1, game.cursor.row + c.dy));
        game.cursor = { col, row };
        msg = describeBed(game, col, row);
        break;
      }
      case 'use':
        view.cursorOn = true;
        msg = useAt(game, game.cursor.col, game.cursor.row);
        break;
      case 'confirm':
        goToSleep();
        break;
      case 'tool':
        msg = selectTool(game, TOOLS[c.index]);
        break;
      case 'seedStep':
        msg = cycleSeed(game, c.dir);
        break;
      case 'sellAll':
        msg = sell(game, null);
        break;
      case 'refill':
        msg = refillCan(game);
        break;
      case 'click': {
        const t = c.target;
        if (!t) break;
        if (t.kind === 'bed') {
          view.cursorOn = false;
          msg = useAt(game, t.col, t.row);
        } else if (t.kind === 'well') msg = refillCan(game);
        else if (t.kind === 'tool') msg = selectTool(game, t.tool ?? TOOLS[t.index]);
        else if (t.kind === 'seed') msg = selectSeed(game, t.crop);
        else if (t.kind === 'buy') msg = buy(game, t.crop);
        else if (t.kind === 'sell') msg = sell(game, t.crop ?? null);
        else if (t.kind === 'sleep') goToSleep();
        break;
      }
    }
    if (msg) view.messageT = 3;
    announce(msg);
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    view.time += dt;
    for (const c of input.drain()) command(c);
    react(fx, game.events);
    sound.play(game.events);
    game.events.length = 0;
    stepEffects(fx, dt);

    if (view.screen === SCREEN_NIGHT) {
      view.nightK += dt / NIGHT_SECONDS;
      if (view.nightK >= 1) {
        wake(game);
        view.screen = SCREEN_PLAY;
        view.morning = 4;
        announce(game.report.join(' '));
      }
    } else if (view.morning > 0) view.morning -= dt * 0.35;
    // an action's answer shows for three seconds, then the status line goes back to describing beds
    if (view.messageT > 0 && (view.messageT -= dt) <= 0) game.message = '';

    view.pointer = input.state.pointer;
    view.hover = input.state.hover;
    const h = view.hover;
    view.statusLine = h?.kind === 'bed' && view.screen === SCREEN_PLAY && !game.message ? describeBed(game, h.col, h.row) : '';
    if (h?.kind === 'bed' && view.screen === SCREEN_PLAY) game.cursor = { col: h.col, row: h.row };
    renderer.draw(game, view, fx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
