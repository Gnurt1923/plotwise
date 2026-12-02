// Feedback that answers each action in the same frame: water drops from the can, seeds popping
// into the soil, a picked crop flying to the basket, coins from a sale. Fed by the game's events,
// drawn over the garden, never read by the rules.
import { CROP_ORDER, PLOT } from '../config.js';
import { basketSlot, tileRect } from './layout.js';
import { drawProduce } from './plants.js';
import { drawCoin } from './icons.js';

export function createEffects() {
  return { drops: [], flyers: [], pops: [], splashes: new Map(), pour: 0 };
}

export function react(fx, events) {
  for (const e of events) {
    if (e.col !== undefined) {
      const r = tileRect(e.col, e.row);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      if (e.type === 'water') {
        fx.pour = 1;
        fx.splashes.set(e.row * PLOT.cols + e.col, 1);
        for (let i = 0; i < 14; i++) fx.drops.push({ x: cx + 20 + Math.random() * 10, y: cy - 34, vx: -40 - Math.random() * 60, vy: 40 + Math.random() * 60, life: 0.45 });
      } else if (e.type === 'harvest') {
        const slot = basketSlot(CROP_ORDER.indexOf(e.kind));
        fx.flyers.push({ kind: e.kind, x0: cx, y0: cy, x1: slot.x + 22, y1: slot.y + 23, t: 0 });
        fx.pops.push({ text: `+${e.count}`, x: cx, y: cy - 30, life: 0.8, color: '#3f7a2a' });
      } else if (e.type === 'plant') {
        fx.pops.push({ text: 'sown', x: cx, y: cy - 26, life: 0.7, color: '#7a6250' });
      } else if (e.type === 'compost') {
        fx.pops.push({ text: '+rich', x: cx, y: cy - 26, life: 0.7, color: '#4b3220' });
      } else if (e.type === 'clear') {
        fx.pops.push({ text: 'cleared', x: cx, y: cy - 26, life: 0.7, color: '#7a6250' });
      }
    } else if (e.type === 'sell') {
      fx.pops.push({ text: `+${e.earned}`, x: 880, y: 630, life: 1.1, color: '#b07c12', coin: true });
    }
  }
}

export function stepEffects(fx, dt) {
  fx.pour = Math.max(0, fx.pour - dt * 3);
  for (const [k, v] of fx.splashes) {
    if (v - dt * 1.5 <= 0) fx.splashes.delete(k);
    else fx.splashes.set(k, v - dt * 1.5);
  }
  fx.drops = fx.drops.filter((d) => {
    d.life -= dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vy += 500 * dt;
    return d.life > 0;
  });
  fx.flyers = fx.flyers.filter((f) => (f.t += dt * 1.8) < 1);
  fx.pops = fx.pops.filter((p) => {
    p.life -= dt;
    p.y -= 30 * dt;
    return p.life > 0;
  });
}

export function drawEffects(ctx, fx) {
  ctx.fillStyle = '#4aa3d8';
  for (const d of fx.drops) {
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, 2, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const f of fx.flyers) {
    const k = f.t * f.t * (3 - 2 * f.t);
    const x = f.x0 + (f.x1 - f.x0) * k;
    const y = f.y0 + (f.y1 - f.y0) * k - Math.sin(Math.PI * f.t) * 90;
    drawProduce(ctx, f.kind, x, y, 1.4 - 0.4 * f.t);
  }
  ctx.textAlign = 'center';
  for (const p of fx.pops) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.font = '900 17px system-ui, sans-serif';
    if (p.coin) drawCoin(ctx, p.x - 30, p.y - 1, 8);
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(p.text, p.x + 1.5, p.y + 1.5);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}
