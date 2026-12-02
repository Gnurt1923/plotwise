// The interface around the beds, kept on cream paper so the garden stays the hero: the season's
// calendar across the top (days gone, today, a three-day forecast, and the crop the market wants),
// the tool belt with the can's water and the day's energy, the seed bag and the harvest basket with
// today's prices, the sell and sleep buttons, and the status line.
import { CROPS, CROP_ORDER, PALETTE, SEASON, WEATHER } from '../config.js';
import { TOOLS, TOOL_NAMES, score } from '../game.js';
import { priceOf } from '../market.js';
import { demandOn, isForecast, weatherOn } from '../season.js';
import { LAYOUT, SELL_ALL, SLEEP, basketSlot, buyButton, dayCell, seedRow, toolSlot } from './layout.js';
import { CROP_COLOR, drawProduce } from './plants.js';
import { drawCoin, drawTool, drawWeather } from './icons.js';

const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export function text(ctx, str, x, y, size, color = PALETTE.ink, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${SANS}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function card(ctx, r, fill = PALETTE.paper, stroke = PALETTE.line) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function button(ctx, r, label, { primary = false, hover = false, disabled = false } = {}) {
  ctx.fillStyle = disabled ? '#e6d9bd' : primary ? (hover ? '#c4552f' : PALETTE.accent) : hover ? '#f0e2c0' : '#f6ead0';
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = primary ? '#a8432a' : PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, primary ? 18 : 15, disabled ? PALETTE.inkSoft : primary ? '#fff6df' : PALETTE.ink, 'center', 800);
}

export function drawHud(ctx, game, view) {
  drawCalendar(ctx, game);
  drawBelt(ctx, game, view);
  drawPanel(ctx, game, view);
  drawStatus(ctx, game, view);
}

function drawCalendar(ctx, game) {
  const c = LAYOUT.calendar;
  card(ctx, c);
  text(ctx, SEASON.name.toUpperCase(), c.x + 20, c.y + 24, 13, PALETTE.inkSoft, 'left', 800);
  text(ctx, `Day ${game.day}`, c.x + 20, c.y + 52, 30, PALETTE.ink, 'left', 900);
  text(ctx, `of ${SEASON.days}`, c.x + 138, c.y + 56, 15, PALETTE.inkSoft, 'left', 700);
  text(ctx, `${SEASON.days - game.day} days left`, c.x + 20, c.y + 72, 12, PALETTE.inkSoft, 'left', 600);
  text(ctx, 'NIGHT WEATHER  ·  MARKET WANTS', dayCell(1).x, c.y + 10, 10, PALETTE.inkSoft, 'left', 800);
  for (let d = 1; d <= SEASON.days; d++) {
    const r = dayCell(d);
    const past = d < game.day;
    const today = d === game.day;
    ctx.fillStyle = today ? '#ffe3a3' : past ? '#efe3c6' : '#fffaf0';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = today ? PALETTE.accent : PALETTE.line;
    ctx.lineWidth = today ? 3 : 1.5;
    ctx.stroke();
    text(ctx, String(d), r.x + r.w / 2, r.y + 9, 10, past ? PALETTE.inkSoft : PALETTE.ink, 'center', 800);
    if (isForecast(d, game.day)) {
      ctx.globalAlpha = past ? 0.45 : 1;
      drawWeather(ctx, weatherOn(game.season, d), r.x + r.w / 2, r.y + 26, 0.85);
      if (!past) drawProduce(ctx, demandOn(game.season, d), r.x + r.w / 2, r.y + 43, 0.55);
      ctx.globalAlpha = 1;
    } else text(ctx, '?', r.x + r.w / 2, r.y + 30, 15, '#c9b58e', 'center', 800);
    if (past) {
      ctx.strokeStyle = 'rgba(122, 98, 80, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x + 5, r.y + r.h - 6);
      ctx.lineTo(r.x + r.w - 5, r.y + 6);
      ctx.stroke();
    }
  }
  // coins and the running score at the right end
  const x = dayCell(SEASON.days).x + 46;
  drawCoin(ctx, x + 10, c.y + 32, 11);
  text(ctx, String(game.coins), x + 28, c.y + 33, 26, PALETTE.ink, 'left', 900);
  text(ctx, `SCORE ${score(game)}`, x, c.y + 62, 12, PALETTE.inkSoft, 'left', 800);
}

function drawBelt(ctx, game, view) {
  const b = LAYOUT.belt;
  card(ctx, b);
  TOOLS.forEach((tool, i) => {
    const r = toolSlot(i);
    const on = game.tool === tool;
    ctx.fillStyle = on ? '#ffe3a3' : '#fffaf0';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = on ? PALETTE.accent : PALETTE.line;
    ctx.lineWidth = on ? 3 : 1.5;
    ctx.stroke();
    drawTool(ctx, tool, r.x + r.w / 2, r.y + 34, 1.05, game);
    text(ctx, String(i + 1), r.x + 8, r.y + 11, 11, PALETTE.inkSoft, 'left', 800);
    const sub = tool === 'can' ? `${game.can}/${SEASON.canSize}` : tool === 'seed' ? `${game.seeds[game.seedKind] ?? 0} ${CROPS[game.seedKind].name.split(' ').pop().toLowerCase()}` : tool === 'compost' ? `${game.compost}` : 'pick';
    text(ctx, sub, r.x + r.w / 2, r.y + 68, 11, PALETTE.ink, 'center', 800);
  });
  // the day's energy, a row of pips above the belt
  const per = 30 / SEASON.energy;
  text(ctx, 'ENERGY', b.x, b.y - 14, 10, PALETTE.inkSoft, 'left', 800);
  for (let i = 0; i < SEASON.energy; i++) {
    ctx.fillStyle = i < game.energy ? (game.energy <= 5 ? PALETTE.bad : PALETTE.good) : '#e0d2b0';
    ctx.fillRect(b.x + 54 + i * 10.5 * per, b.y - 19, 8, 9);
  }
  if (view.hover?.kind === 'tool' && view.hover.index !== undefined) text(ctx, TOOL_NAMES[TOOLS[view.hover.index]], b.x + b.w, b.y - 14, 11, PALETTE.ink, 'right', 800);
}

function drawPanel(ctx, game, view) {
  const p = LAYOUT.panel;
  card(ctx, p);
  text(ctx, 'SEED BAG', p.x + 18, p.y + 28, 14, PALETTE.ink, 'left', 900);
  text(ctx, 'nights · seed price · sells for', p.x + p.w - 18, p.y + 28, 11, PALETTE.inkSoft, 'right', 700);
  const wanted = demandOn(game.season, game.day);
  CROP_ORDER.forEach((kind, i) => {
    const r = seedRow(i);
    const spec = CROPS[kind];
    const held = game.tool === 'seed' && game.seedKind === kind;
    ctx.fillStyle = held ? '#ffe3a3' : i % 2 ? '#fbf1dc' : '#fffaf0';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (held) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    drawProduce(ctx, kind, r.x + 22, r.y + r.h / 2, 1);
    text(ctx, spec.name, r.x + 44, r.y + 16, 15, PALETTE.ink, 'left', 800);
    const traits = [spec.regrow ? `regrows every ${spec.regrow}` : null, spec.likes ? `loves ${WEATHER[spec.likes].name.toLowerCase()}` : null, spec.hates ? `bolts in ${WEATHER[spec.hates].name.toLowerCase()}` : null, spec.needsRich ? 'needs rich soil' : null].filter(Boolean).join(' · ');
    text(ctx, traits, r.x + 44, r.y + 32, 10.5, PALETTE.inkSoft, 'left', 600);
    text(ctx, `×${game.seeds[kind] ?? 0}`, r.x + 252, r.y + r.h / 2, 16, (game.seeds[kind] ?? 0) ? PALETTE.ink : PALETTE.inkSoft, 'right', 900);
    text(ctx, `${spec.days}n`, r.x + 290, r.y + r.h / 2, 13, PALETTE.ink, 'right', 800);
    text(ctx, `${spec.sell}`, r.x + 338, r.y + r.h / 2, 13, kind === wanted ? PALETTE.good : PALETTE.ink, 'right', 800);
    const b = buyButton(i);
    const canBuy = game.coins >= spec.seed;
    button(ctx, b, `buy ${spec.seed}`, { hover: view.hover?.kind === 'buy' && view.hover.crop === kind, disabled: !canBuy });
  });

  text(ctx, 'BASKET', p.x + 18, p.y + 380, 14, PALETTE.ink, 'left', 900);
  text(ctx, `today's price · market wants ${CROPS[wanted].name.toLowerCase()} (×1.5)`, p.x + p.w - 18, p.y + 380, 11, PALETTE.inkSoft, 'right', 700);
  CROP_ORDER.forEach((kind, i) => {
    const r = basketSlot(i);
    const n = game.basket[kind] ?? 0;
    const hover = view.hover?.kind === 'sell' && view.hover.crop === kind && n > 0;
    ctx.fillStyle = hover ? '#f0e2c0' : n ? '#fffaf0' : '#f4ead3';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = kind === wanted ? PALETTE.good : PALETTE.line;
    ctx.lineWidth = kind === wanted ? 2.5 : 1.5;
    ctx.stroke();
    ctx.globalAlpha = n ? 1 : 0.35;
    drawProduce(ctx, kind, r.x + 22, r.y + r.h / 2, 1);
    ctx.globalAlpha = 1;
    text(ctx, `×${n}`, r.x + 44, r.y + 17, 17, n ? PALETTE.ink : PALETTE.inkSoft, 'left', 900);
    drawCoin(ctx, r.x + 50, r.y + 34, 5);
    text(ctx, `${priceOf(game, kind)}`, r.x + 60, r.y + 35, 12, kind === wanted ? PALETTE.good : PALETTE.inkSoft, 'left', 800);
    if (kind === wanted) text(ctx, 'WANTED', r.x + r.w - 8, r.y + 17, 10, PALETTE.good, 'right', 900);
  });
  const total = CROP_ORDER.reduce((s, k) => s + (game.basket[k] ?? 0) * priceOf(game, k), 0);
  button(ctx, SELL_ALL, total ? `Sell all · ${total}` : 'Sell all', { hover: view.hover?.kind === 'sell' && !view.hover.crop, disabled: !total });
  button(ctx, SLEEP, game.day === SEASON.days ? 'Sleep · end season' : 'Sleep  (Enter)', { primary: true, hover: view.hover?.kind === 'sleep' });
}

function drawStatus(ctx, game, view) {
  const s = LAYOUT.status;
  card(ctx, s, '#fffaf0');
  const line = view.statusLine || game.message || game.report[game.report.length - 1] || '';
  text(ctx, line, s.x + 18, s.y + s.h / 2 + 1, 15, PALETTE.ink, 'left', 700);
  text(ctx, 'WASD/arrows move · Space use · 1-4 tools · Q/E seed · F sell · Enter sleep', s.x + s.w - 16, s.y + s.h / 2 + 1, 11, PALETTE.inkSoft, 'right', 700);
}

