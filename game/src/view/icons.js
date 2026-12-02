// Small drawn icons: the four tools (watering can, seed bag, compost fork, hands), the four kinds of
// weather for the calendar, and a coin. drawToolInHand is the cursor: the tool held over the bed,
// tipped to pour while the can is in use.
import { PALETTE } from '../config.js';

const TAU = Math.PI * 2;

export function drawCan(ctx, x, y, s = 1, tilt = 0, fill = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // spout
  ctx.strokeStyle = '#3f7f9e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, 2);
  ctx.lineTo(26, -12);
  ctx.stroke();
  ctx.fillStyle = '#3f7f9e';
  ctx.beginPath();
  ctx.ellipse(27, -13, 5, 3, -0.7, 0, TAU);
  ctx.fill();
  // body
  ctx.fillStyle = '#5aa6c9';
  ctx.beginPath();
  ctx.roundRect(-14, -10, 26, 24, 4);
  ctx.fill();
  // water level
  ctx.fillStyle = '#2f77a8';
  const h = 20 * Math.max(0, Math.min(1, fill));
  ctx.fillRect(-11, 12 - h, 20, h);
  // handle
  ctx.strokeStyle = '#3f7f9e';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(-2, -10, 10, Math.PI, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawSeedBag(ctx, x, y, s = 1, color = '#d2335c') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#e8d3a2';
  ctx.beginPath();
  ctx.moveTo(-13, -12);
  ctx.lineTo(13, -12);
  ctx.lineTo(15, 14);
  ctx.lineTo(-15, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a8865a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 3, 7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#a8865a';
  ctx.fillRect(-13, -12, 26, 4);
  ctx.restore();
}

export function drawFork(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#8a5b37';
  ctx.fillRect(-2.5, -18, 5, 20);
  ctx.fillStyle = '#7b8a92';
  ctx.fillRect(-9, 1, 18, 4);
  for (let i = 0; i < 3; i++) ctx.fillRect(-9 + i * 7.5, 4, 3, 12);
  ctx.restore();
}

export function drawHand(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#e9b07a';
  ctx.beginPath();
  ctx.roundRect(-10, -4, 20, 18, 6);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.roundRect(-10 + i * 5.3, -16, 4.6, 14, 2.3);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(12, 4, 4, 8, -0.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawTool(ctx, tool, x, y, s, game) {
  if (tool === 'can') drawCan(ctx, x, y, s, 0, game ? game.can / 8 : 1);
  else if (tool === 'seed') drawSeedBag(ctx, x, y, s, game ? SEED_COLORS[game.seedKind] : undefined);
  else if (tool === 'compost') drawFork(ctx, x, y, s);
  else drawHand(ctx, x, y, s);
}

const SEED_COLORS = { radish: '#d2335c', lettuce: '#9ccf4a', bean: '#e0452f', carrot: '#ef8a1f', sunflower: '#f2c12e', pumpkin: '#e27a1c' };

/** The tool held over the bed under the pointer; `pour` 0..1 tips the can. */
export function drawToolInHand(ctx, game, x, y, pour) {
  ctx.save();
  ctx.shadowColor = 'rgba(40, 25, 10, 0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 6;
  // the can hangs up and to the left, so its spout pours onto the point itself
  const tilt = -0.15 + pour * 0.75;
  const cx = x - 34;
  const cy = y - 38;
  if (game.tool === 'can') drawCan(ctx, cx, cy, 1.15, tilt, game.can / 8);
  else drawTool(ctx, game.tool, x + 10, y - 20, 1.1, game);
  ctx.restore();
  if (game.tool === 'can' && pour > 0) {
    // the stream from the rose of the spout, falling onto the bed
    const sx = cx + (Math.cos(tilt) * 27 - Math.sin(tilt) * -13) * 1.15;
    const sy = cy + (Math.sin(tilt) * 27 + Math.cos(tilt) * -13) * 1.15;
    ctx.fillStyle = `rgba(74, 163, 216, ${Math.min(1, pour * 1.4)})`;
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      const dx = (i % 3 - 1) * 4 + k * 6;
      ctx.beginPath();
      ctx.ellipse(sx + dx, sy + 6 + k * 34, 2.2, 3.6, 0, 0, TAU);
      ctx.fill();
    }
  }
}

export function drawWeather(ctx, kind, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (kind === 'sun' || kind === 'heat') {
    ctx.fillStyle = kind === 'heat' ? '#e2522c' : '#f2b62e';
    ctx.beginPath();
    ctx.arc(0, 0, kind === 'heat' ? 7.5 : 6.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5);
      ctx.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 12.5);
      ctx.stroke();
    }
  } else {
    if (kind === 'rain') {
      ctx.strokeStyle = PALETTE.water;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-6 + i * 6, 5);
        ctx.lineTo(-8 + i * 6, 11);
        ctx.stroke();
      }
    }
    ctx.fillStyle = kind === 'rain' ? '#8c9bb0' : '#b9c2cf';
    ctx.beginPath();
    ctx.arc(-5, 1, 6, 0, TAU);
    ctx.arc(2, -3, 7.5, 0, TAU);
    ctx.arc(8, 2, 5, 0, TAU);
    ctx.fill();
    ctx.fillRect(-5, 1, 13, 6);
  }
  ctx.restore();
}

export function drawCoin(ctx, x, y, r = 8) {
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b07c12';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f7d77a';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.35, 0, TAU);
  ctx.fill();
}
