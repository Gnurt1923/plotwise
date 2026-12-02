// Where everything sits on the 1280x800 screen, shared by the drawing and by the mouse: the
// calendar across the top, the plot of beds as the hero on the left, the well, compost heap and
// tool belt under it, and the seed bag, basket and market on the right. hitTest names what a
// point is over.
import { CROP_ORDER, PLOT, SEASON } from '../config.js';

export const SCREEN = { w: 1280, h: 800 };
export const TILE = 80;

export const LAYOUT = {
  calendar: { x: 24, y: 14, w: 1232, h: 82 },
  plot: { x: 64, y: 150, w: PLOT.cols * TILE, h: PLOT.rows * TILE },
  well: { x: 52, y: 592, w: 132, h: 118 },
  compost: { x: 196, y: 592, w: 132, h: 118 },
  belt: { x: 344, y: 604, w: 372, h: 96 },
  panel: { x: 760, y: 116, w: 496, h: 604 },
  status: { x: 24, y: 734, w: 1232, h: 52 },
};

export const DAY_CELL = { w: 30, h: 52, gap: 4, x0: 292 };

/** The four tool slots of the belt. */
export function toolSlot(i) {
  const b = LAYOUT.belt;
  return { x: b.x + 10 + i * 90, y: b.y + 8, w: 80, h: 80 };
}

/** A row of the seed bag (one per crop), with its buy button at the right. */
export function seedRow(i) {
  const p = LAYOUT.panel;
  return { x: p.x + 16, y: p.y + 56 + i * 50, w: p.w - 32, h: 44 };
}

export function buyButton(i) {
  const r = seedRow(i);
  return { x: r.x + r.w - 76, y: r.y + 8, w: 68, h: 28 };
}

/** A slot of the harvest basket. */
export function basketSlot(i) {
  const p = LAYOUT.panel;
  return { x: p.x + 16 + (i % 3) * 156, y: p.y + 404 + Math.floor(i / 3) * 52, w: 148, h: 46 };
}

export const SELL_ALL = { x: 776, y: 646, w: 200, h: 56 };
export const SLEEP = { x: 1000, y: 646, w: 240, h: 56 };

export function tileRect(col, row) {
  return { x: LAYOUT.plot.x + col * TILE, y: LAYOUT.plot.y + row * TILE, w: TILE, h: TILE };
}

export function inside(r, x, y) {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

/** What the point (x, y) on the screen is over: { kind, ... } or null. */
export function hitTest(x, y) {
  const p = LAYOUT.plot;
  if (inside(p, x, y)) return { kind: 'bed', col: Math.floor((x - p.x) / TILE), row: Math.floor((y - p.y) / TILE) };
  if (inside(LAYOUT.well, x, y)) return { kind: 'well' };
  if (inside(LAYOUT.compost, x, y)) return { kind: 'tool', tool: 'compost' };
  for (let i = 0; i < 4; i++) if (inside(toolSlot(i), x, y)) return { kind: 'tool', index: i };
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (inside(buyButton(i), x, y)) return { kind: 'buy', crop: CROP_ORDER[i] };
    if (inside(seedRow(i), x, y)) return { kind: 'seed', crop: CROP_ORDER[i] };
  }
  for (let i = 0; i < CROP_ORDER.length; i++) if (inside(basketSlot(i), x, y)) return { kind: 'sell', crop: CROP_ORDER[i] };
  if (inside(SELL_ALL, x, y)) return { kind: 'sell' };
  if (inside(SLEEP, x, y)) return { kind: 'sleep' };
  for (let d = 1; d <= SEASON.days; d++) {
    const c = dayCell(d);
    if (inside(c, x, y)) return { kind: 'day', day: d };
  }
  return null;
}

export function dayCell(d) {
  const c = LAYOUT.calendar;
  return { x: c.x + DAY_CELL.x0 + (d - 1) * (DAY_CELL.w + DAY_CELL.gap), y: c.y + 18, w: DAY_CELL.w, h: DAY_CELL.h };
}
