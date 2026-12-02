// The screenshot scenes behind ?shot=midsummer|early|morning|end (with &seed=N). Each one plays the
// season forward from day 1 with the scripted gardener (gardener.js), through the real rules, and
// stops on a given day, so the beds are what a real summer looks like and the frames of one seed
// show the same garden growing.
import { PLOT } from './config.js';
import { bedAt, createGame, refillCan, selectTool, sleep, useAt, wake } from './game.js';
import { isRipe } from './crops.js';
import { playDay, playSeason } from './gardener.js';
import { tileRect } from './view/layout.js';
import { describeBed } from './view/garden.js';
import { SCREEN_END, SCREEN_PLAY } from './view/renderer.js';

function playTo(game, day, skill) {
  while (game.day < day) {
    playDay(game, skill);
    sleep(game);
    wake(game);
  }
}

/** The bed nearest the middle of the plot that passes `test`. */
function findBed(game, test) {
  let best = { col: 3, row: 2 };
  let bestD = Infinity;
  for (let row = 0; row < PLOT.rows; row++) {
    for (let col = 0; col < PLOT.cols; col++) {
      const d = Math.abs(col - 3.5) + Math.abs(row - 2) * 1.2;
      if (d < bestD && test(bedAt(game, col, row))) {
        bestD = d;
        best = { col, row };
      }
    }
  }
  return best;
}

function pointAt(cell) {
  const r = tileRect(cell.col, cell.row);
  return { x: r.x + r.w * 0.5, y: r.y + r.h * 0.5 };
}

/** Stages the scene `name`; returns { game, view, events } for main.js to paint. */
export function stageShot(name, seed) {
  const game = createGame(seed);
  const view = { screen: SCREEN_PLAY, time: 2.2, morning: 0, cursorOn: false, pointer: null, hover: null, statusLine: '' };
  let events = [];
  if (name === 'early' || name === 'midsummer') {
    // the same garden in the middle of day 8, and first thing on day 12: the can in hand
    playTo(game, name === 'early' ? 8 : 12, 0.85);
    if (name === 'early') playDay(game, 0.35);
    // a fresh can from the well, poured on the driest bed near the middle
    refillCan(game);
    const cell = findBed(game, (b) => b.crop && !b.dead && !isRipe(b) && b.wet < 3);
    game.events.length = 0;
    useAt(game, cell.col, cell.row);
    events = game.events.slice();
    view.pointer = pointAt(cell);
    view.statusLine = game.message;
  } else if (name === 'morning') {
    // the morning of day 10: what the night did, and the ripe crops waiting
    playTo(game, 10, 0.85);
    view.morning = 1;
    view.lastNight = game.season.weather[game.day - 2];
    selectTool(game, 'hand');
    const cell = findBed(game, (b) => isRipe(b));
    view.pointer = pointAt(cell);
    view.statusLine = describeBed(game, cell.col, cell.row);
  } else {
    playSeason(game, { skill: 0.85 });
    view.screen = SCREEN_END;
    view.best = game.final.score;
    view.newBest = true;
  }
  return { game, view, events };
}

