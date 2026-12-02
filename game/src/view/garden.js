// The garden itself, the hero of the screen: grass, the picket fence, the forty beds (soil darker
// the wetter it is, flecked with compost the richer it is, cracked when it is dry under a crop),
// the plants, the cursor's bed, and the well and compost heap by the gate.
import { CROPS, PALETTE, PLOT, SEASON } from '../config.js';
import { isRipe, nightsToRipe, stageOf } from '../crops.js';
import { bedAt } from '../game.js';
import { LAYOUT, tileRect } from './layout.js';
import { drawPlant } from './plants.js';
import { drawCan } from './icons.js';

const TAU = Math.PI * 2;

export function drawGarden(ctx, game, view) {
  drawGrass(ctx);
  drawFence(ctx);
  for (let row = 0; row < PLOT.rows; row++) {
    for (let col = 0; col < PLOT.cols; col++) drawBed(ctx, game, col, row, view);
  }
  drawCursor(ctx, game, view);
  drawWell(ctx, game);
  drawCompost(ctx, game);
}

function drawGrass(ctx) {
  const p = LAYOUT.plot;
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(p.x - 40, p.y - 34, p.w + 80, p.h + 68);
  // tufts, placed by a fixed pattern so the lawn never flickers
  ctx.strokeStyle = PALETTE.grassDark;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 70; i++) {
    const x = p.x - 34 + ((i * 97) % (p.w + 68));
    const y = p.y - 28 + ((i * 53) % (p.h + 56));
    if (x > p.x - 4 && x < p.x + p.w + 4 && y > p.y - 4 && y < p.y + p.h + 4) continue;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y - 5);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 4, y - 6);
    ctx.stroke();
  }
}

function drawFence(ctx) {
  const p = LAYOUT.plot;
  const x0 = p.x - 22;
  const y0 = p.y - 20;
  const x1 = p.x + p.w + 22;
  const y1 = p.y + p.h + 20;
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(x0, y0 - 2, x1 - x0, 5);
  ctx.fillRect(x0, y1 - 2, x1 - x0, 5);
  ctx.fillRect(x0 - 2, y0, 5, y1 - y0);
  ctx.fillRect(x1 - 2, y0, 5, y1 - y0);
  ctx.fillStyle = '#e8cf9d';
  for (let x = x0; x <= x1; x += 24) {
    ctx.fillRect(x - 3, y0 - 10, 6, 14);
    ctx.fillRect(x - 3, y1 - 10, 6, 14);
  }
  for (let y = y0 + 24; y < y1; y += 24) {
    ctx.fillRect(x0 - 3, y - 10, 6, 14);
    ctx.fillRect(x1 - 3, y - 10, 6, 14);
  }
}

function drawBed(ctx, game, col, row, view) {
  const bed = bedAt(game, col, row);
  const r = tileRect(col, row);
  const pad = 4;
  ctx.fillStyle = PALETTE.soilWet[Math.min(3, bed.wet)];
  ctx.beginPath();
  ctx.roundRect(r.x + pad, r.y + pad, r.w - pad * 2, r.h - pad * 2, 8);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(40, 22, 10, 0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (i * r.h) / 4);
    ctx.lineTo(r.x + r.w - 10, r.y + (i * r.h) / 4);
    ctx.stroke();
  }
  // richness: dark compost flecks, one cluster per point
  ctx.fillStyle = PALETTE.soilRich;
  for (let i = 0; i < bed.rich * 4; i++) {
    const fx = r.x + 12 + ((i * 37 + col * 13) % (r.w - 24));
    const fy = r.y + 12 + ((i * 23 + row * 29) % (r.h - 24));
    ctx.fillRect(fx, fy, 3, 3);
  }
  // dry soil under a crop cracks: water it today
  if (bed.crop && !bed.dead && bed.wet === 0) {
    ctx.strokeStyle = 'rgba(250, 230, 190, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + 60);
    ctx.lineTo(r.x + 24, r.y + 52);
    ctx.lineTo(r.x + 30, r.y + 64);
    ctx.moveTo(r.x + 50, r.y + 16);
    ctx.lineTo(r.x + 58, r.y + 26);
    ctx.lineTo(r.x + 68, r.y + 22);
    ctx.stroke();
  }
  // a fresh watering glints for a moment
  const splash = view.splashes.get(row * PLOT.cols + col);
  if (splash) {
    // ripples where the water lands
    ctx.strokeStyle = `rgba(150, 210, 245, ${0.9 * splash})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const rr = 8 + (1 - splash) * 14 + i * 7;
      ctx.beginPath();
      ctx.ellipse(r.x + r.w * (0.35 + i * 0.15), r.y + r.h * (0.62 + (i % 2) * 0.12), rr, rr * 0.45, 0, 0, TAU);
      ctx.stroke();
    }
  }
  if (!bed.crop) return;
  const stage = stageOf(bed);
  const ripe = isRipe(bed);
  const glow = ripe ? 0.6 + 0.4 * Math.sin(view.time * 3 + col + row) : 0;
  drawPlant(ctx, bed.crop, stage, r.x + r.w / 2, r.y + r.h / 2 + 4, view.time, { dead: !!bed.dead, thirsty: bed.wet === 0, ripeGlow: glow });
  if (bed.grewTonight && view.morning > 0) {
    // the night's growth: a small green arrow in the corner, fading through the morning
    ctx.globalAlpha = Math.min(1, view.morning);
    ctx.fillStyle = PALETTE.good;
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + 20);
    ctx.lineTo(r.x + 18, r.y + 11);
    ctx.lineTo(r.x + 24, r.y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (ripe) {
    ctx.fillStyle = '#fff6df';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('RIPE', r.x + 9, r.y + 17);
  }
  // a thirsty crop shows a drop
  if (!bed.dead && bed.wet === 0) {
    ctx.fillStyle = PALETTE.water;
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 16, r.y + 9);
    ctx.quadraticCurveTo(r.x + r.w - 9, r.y + 19, r.x + r.w - 16, r.y + 21);
    ctx.quadraticCurveTo(r.x + r.w - 23, r.y + 19, r.x + r.w - 16, r.y + 9);
    ctx.fill();
  }
}

function drawCursor(ctx, game, view) {
  if (!view.cursorOn) return;
  const { col, row } = game.cursor;
  const r = tileRect(col, row);
  ctx.strokeStyle = '#fff6df';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 5]);
  ctx.lineDashOffset = -view.time * 20;
  ctx.beginPath();
  ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 9);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawWell(ctx, game) {
  const w = LAYOUT.well;
  const cx = w.x + w.w / 2;
  ctx.fillStyle = '#9aa4a8';
  ctx.beginPath();
  ctx.ellipse(cx, w.y + 78, 42, 16, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#7b868b';
  ctx.fillRect(cx - 42, w.y + 52, 84, 26);
  ctx.fillStyle = '#4aa3d8';
  ctx.beginPath();
  ctx.ellipse(cx, w.y + 52, 34, 11, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a5b37';
  ctx.fillRect(cx - 40, w.y + 12, 6, 42);
  ctx.fillRect(cx + 34, w.y + 12, 6, 42);
  ctx.fillStyle = '#b5523a';
  ctx.beginPath();
  ctx.moveTo(cx - 50, w.y + 16);
  ctx.lineTo(cx, w.y - 4);
  ctx.lineTo(cx + 50, w.y + 16);
  ctx.closePath();
  ctx.fill();
  label(ctx, `WELL  ${game.can}/${SEASON.canSize}`, cx, w.y + 108);
  drawCan(ctx, cx + 30, w.y + 76, 0.6, 0, game.can / SEASON.canSize);
}

function drawCompost(ctx, game) {
  const c = LAYOUT.compost;
  const cx = c.x + c.w / 2;
  ctx.fillStyle = '#8a5b37';
  ctx.fillRect(cx - 44, c.y + 30, 88, 56);
  ctx.fillStyle = '#a06a40';
  for (let i = 0; i < 4; i++) ctx.fillRect(cx - 44, c.y + 34 + i * 14, 88, 3);
  const heap = Math.min(5, game.compost);
  ctx.fillStyle = '#4b3220';
  for (let i = 0; i < heap; i++) {
    ctx.beginPath();
    ctx.ellipse(cx - 24 + i * 12, c.y + 32, 14, 9, 0, Math.PI, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#6a9a3c';
  if (heap) ctx.fillRect(cx - 6, c.y + 20, 6, 4);
  label(ctx, `COMPOST  ${game.compost}`, cx, c.y + 108);
}

function label(ctx, text, x, y) {
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(text, x, y);
}

/** A one-line description of a bed for the status bar. */
export function describeBed(game, col, row) {
  const bed = bedAt(game, col, row);
  if (!bed) return '';
  const soil = `soil ${['dry', 'damp', 'wet', 'soaked'][bed.wet]}, ${['spent', 'poor', 'good', 'rich'][bed.rich]}`;
  if (!bed.crop) return `Empty bed · ${soil}`;
  const name = CROPS[bed.crop].name;
  if (bed.dead) return `${name}: ${bed.dead}. Click to clear it onto the compost · ${soil}`;
  if (isRipe(bed)) return `${name}: ripe! Click to pick · ${soil}`;
  const n = nightsToRipe(bed);
  return `${name} · ${['seed', 'sprout', 'leafy', 'budding'][stageOf(bed)]} · ${n} watered night${n === 1 ? '' : 's'} to ripe · ${soil}`;
}

