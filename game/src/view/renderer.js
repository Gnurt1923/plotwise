// Paints a frame: the 1280x800 screen scaled to fit the window (letterboxed), the garden, the
// interface, the action feedback, the tool in hand, and whichever screen is laid over the top.
import { PALETTE } from '../config.js';
import { SCREEN, LAYOUT, inside } from './layout.js';
import { drawGarden } from './garden.js';
import { drawHud } from './hud.js';
import { drawEffects } from './effects.js';
import { drawToolInHand } from './icons.js';
import { tileRect } from './layout.js';
import { drawMorningReport, drawNight, drawSeasonEnd, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_NIGHT = 'night';
export const SCREEN_END = 'end';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const fit = { scale: 1, x: 0, y: 0, dpr: 1 };
  const resize = () => {
    fit.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * fit.dpr);
    canvas.height = Math.round(window.innerHeight * fit.dpr);
    fit.scale = Math.min(window.innerWidth / SCREEN.w, window.innerHeight / SCREEN.h);
    fit.x = (window.innerWidth - SCREEN.w * fit.scale) / 2;
    fit.y = (window.innerHeight - SCREEN.h * fit.scale) / 2;
  };
  resize();
  window.addEventListener('resize', resize);

  return {
    toScreen(clientX, clientY) {
      return { x: (clientX - fit.x) / fit.scale, y: (clientY - fit.y) / fit.scale };
    },
    draw(game, view, fx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#2b2018';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = fit.scale * fit.dpr;
      ctx.setTransform(s, 0, 0, s, fit.x * fit.dpr, fit.y * fit.dpr);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, SCREEN.w, SCREEN.h);
      ctx.clip();
      ctx.fillStyle = PALETTE.sky;
      ctx.fillRect(0, 0, SCREEN.w, SCREEN.h);
      drawGarden(ctx, game, { ...view, splashes: fx.splashes });
      drawHud(ctx, game, view);
      drawEffects(ctx, fx);
      if (view.screen === SCREEN_PLAY) drawHeldTool(ctx, game, view, fx);
      if (view.screen === SCREEN_PLAY && view.morning > 0 && game.day > 1) drawMorningReport(ctx, game, view);
      if (view.screen === SCREEN_NIGHT) drawNight(ctx, game, view, view.nightK);
      if (view.screen === SCREEN_TITLE) drawTitle(ctx, view);
      if (view.screen === SCREEN_END) drawSeasonEnd(ctx, game, view);
      ctx.restore();
    },
  };
}

/** The tool in hand: at the pointer over the plot, or over the keyboard cursor's bed. */
function drawHeldTool(ctx, game, view, fx) {
  let x;
  let y;
  if (view.pointer && inside(LAYOUT.plot, view.pointer.x, view.pointer.y)) {
    x = view.pointer.x;
    y = view.pointer.y;
  } else if (view.cursorOn) {
    const r = tileRect(game.cursor.col, game.cursor.row);
    x = r.x + r.w * 0.5;
    y = r.y + r.h * 0.5;
  } else return;
  drawToolInHand(ctx, game, x, y, fx.pour);
}
