// The screens laid over the garden: the title card, the night between days (the sky darkens, the
// night's weather passes, and the morning report says what grew, what went thirsty and what was
// lost), and the season's end with the final score, the medal and the harvest tally.
import { CROPS, CROP_ORDER, PALETTE, SEASON, WEATHER } from '../config.js';
import { SCREEN } from './layout.js';
import { text } from './hud.js';
import { drawProduce } from './plants.js';
import { drawCoin, drawWeather } from './icons.js';

function sheet(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, view) {
  ctx.fillStyle = 'rgba(59, 42, 30, 0.45)';
  ctx.fillRect(0, 0, SCREEN.w, SCREEN.h);
  const cx = SCREEN.w / 2;
  sheet(ctx, cx - 330, 150, 660, 470);
  text(ctx, 'PLOTWISE', cx, 228, 74, '#4f8f3a', 'center', 900);
  text(ctx, 'one summer, forty beds, every day a choice', cx, 284, 19, PALETTE.inkSoft, 'center', 700);
  CROP_ORDER.forEach((k, i) => drawProduce(ctx, k, cx - 150 + i * 60, 336, 1.7));
  const lines = [
    ['Sow', 'pick a seed from the bag, click a bed'],
    ['Water', 'wet soil grows a crop each night, and stays wet into tomorrow'],
    ['Pick', 'click a ripe crop; sell when the market wants it'],
    ['Sleep', 'the night’s weather passes: read the forecast first'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, cx - 250, 392 + i * 32, 17, PALETTE.accent, 'left', 900);
    text(ctx, v, cx - 170, 392 + i * 32, 16, PALETTE.ink, 'left', 600);
  });
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(view.time * 3);
  text(ctx, 'Click or press Enter to start the season', cx, 552, 21, PALETTE.ink, 'center', 900);
  ctx.globalAlpha = 1;
  if (view.best) text(ctx, `Best season: ${view.best}`, cx, 592, 15, PALETTE.inkSoft, 'center', 800);
}

/** The night: `k` runs 0..1 through the transition; the morning report shows once it is light. */
export function drawNight(ctx, game, view, k) {
  const dark = k < 0.5 ? k * 2 : 2 - k * 2;
  ctx.fillStyle = `rgba(31, 39, 71, ${0.85 * Math.min(1, dark * 1.4)})`;
  ctx.fillRect(0, 0, SCREEN.w, SCREEN.h);
  const weather = view.lastNight;
  if (weather && dark > 0.2) {
    ctx.globalAlpha = Math.min(1, dark * 1.5);
    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(150, 200, 240, 0.7)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 120; i++) {
        const x = (i * 131 + view.time * 60) % SCREEN.w;
        const y = (i * 71 + view.time * 700) % SCREEN.h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 14);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#fff6df';
      for (let i = 0; i < 60; i++) ctx.fillRect((i * 211) % SCREEN.w, (i * 97) % 420, 2, 2);
      ctx.beginPath();
      ctx.arc(1040, 120, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(31, 39, 71, 1)';
      ctx.beginPath();
      ctx.arc(1054, 110, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, `Night of day ${game.day - 1}: ${WEATHER[weather].name.toLowerCase()}`, SCREEN.w / 2, 400, 30, '#fff6df', 'center', 900);
    ctx.globalAlpha = 1;
  }
}

export function drawMorningReport(ctx, game, view) {
  const lines = game.report;
  // over the seed bag, so the beds stay in view while the report is read
  const w = 496;
  const h = 64 + lines.length * 28;
  const x = 760;
  const y = 116;
  ctx.globalAlpha = Math.min(1, view.morning * 1.5);
  sheet(ctx, x, y, w, h);
  drawWeather(ctx, view.lastNight ?? 'sun', x + 34, y + 34, 1.4);
  text(ctx, `Morning of day ${game.day}`, x + 62, y + 34, 22, PALETTE.ink, 'left', 900);
  lines.forEach((l, i) => text(ctx, l, x + 26, y + 72 + i * 28, 15, i === 0 ? PALETTE.inkSoft : PALETTE.ink, 'left', 700));
  ctx.globalAlpha = 1;
}

export function drawSeasonEnd(ctx, game, view) {
  ctx.fillStyle = 'rgba(59, 42, 30, 0.55)';
  ctx.fillRect(0, 0, SCREEN.w, SCREEN.h);
  const cx = SCREEN.w / 2;
  sheet(ctx, cx - 360, 110, 720, 560);
  const f = game.final;
  text(ctx, `The ${SEASON.name} is over`, cx, 166, 36, PALETTE.ink, 'center', 900);
  text(ctx, 'FINAL SCORE', cx, 214, 13, PALETTE.inkSoft, 'center', 800);
  drawCoin(ctx, cx - 92, 262, 18);
  text(ctx, String(f.score), cx + 14, 264, 56, PALETTE.ink, 'center', 900);
  const medalColor = { Gold: '#d9a521', Silver: '#9aa4ae', Bronze: '#b8743a' }[f.medal] ?? PALETTE.inkSoft;
  text(ctx, f.medal ? `${f.medal} ribbon` : 'No ribbon this year', cx, 318, 22, medalColor, 'center', 900);
  const next = SEASON.medals.slice().reverse().find((m) => m.at > f.score);
  text(ctx, next ? `${next.at - f.score} more for ${next.name}` : 'The best ribbon there is', cx, 346, 13, PALETTE.inkSoft, 'center', 700);
  if (view.newBest) text(ctx, 'NEW BEST SEASON', cx, 372, 16, PALETTE.accent, 'center', 900);
  else if (view.best) text(ctx, `Best season: ${view.best}`, cx, 372, 14, PALETTE.inkSoft, 'center', 800);

  text(ctx, 'HARVESTED', cx - 300, 412, 12, PALETTE.inkSoft, 'left', 800);
  CROP_ORDER.forEach((k, i) => {
    const x = cx - 280 + i * 112;
    drawProduce(ctx, k, x, 452, 1.5);
    text(ctx, `×${game.stats.harvested[k] ?? 0}`, x + 22, 452, 17, PALETTE.ink, 'left', 900);
    text(ctx, CROPS[k].name, x - 18, 484, 11, PALETTE.inkSoft, 'left', 700);
  });
  const s = game.stats;
  const facts = [`earned ${s.earned}`, `spent ${s.spent} on seed`, `${s.lost} crops lost`, f.leftover ? `basket kept: ${f.leftover}` : null].filter(Boolean).join('   ·   ');
  text(ctx, facts, cx, 530, 15, PALETTE.ink, 'center', 700);
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(view.time * 3);
  text(ctx, 'Click or press Enter for a new summer', cx, 610, 20, PALETTE.accent, 'center', 900);
  ctx.globalAlpha = 1;
}
