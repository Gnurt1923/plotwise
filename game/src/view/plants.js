// The plant art, drawn with canvas paths: six crops at five stages each (seed, sprout, leafy,
// budding, ripe), every stage its own silhouette so a crop reads at a glance. Each bed also carries
// a small painted stake in the crop's colour from the day it is sown. drawPlant draws one plant
// centred on (x, y), the middle of its bed; `t` (seconds) sways the leaves.
import { PALETTE } from '../config.js';

export const CROP_COLOR = {
  radish: '#d2335c',
  lettuce: '#9ccf4a',
  bean: '#e0452f',
  carrot: '#ef8a1f',
  sunflower: '#f2c12e',
  pumpkin: '#e27a1c',
};

const TAU = Math.PI * 2;

function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.5, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.5, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 60, 20, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len * 0.85);
  ctx.stroke();
  ctx.restore();
}

function blob(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

function stake(ctx, x, y, kind) {
  ctx.fillStyle = '#b48a55';
  ctx.fillRect(x - 1.5, y - 18, 3, 20);
  blob(ctx, x, y - 20, 5, CROP_COLOR[kind]);
  ctx.strokeStyle = '#fff6df';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function sprout(ctx, x, y, color, size, sway) {
  ctx.strokeStyle = PALETTE.leafDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x, y - size * 0.6);
  ctx.stroke();
  leaf(ctx, x, y - size * 0.6, size, size * 0.55, -1.1 + sway, color);
  leaf(ctx, x, y - size * 0.6, size, size * 0.55, 1.1 + sway, color);
}

/** One plant. `stage` 0..4; `dead` draws it withered; `thirsty` droops it. */
export function drawPlant(ctx, kind, stage, x, y, t, { dead = false, thirsty = false, ripeGlow = 0 } = {}) {
  const sway = Math.sin(t * 1.6 + x * 0.05) * 0.06 - (thirsty ? 0.35 : 0);
  ctx.save();
  stake(ctx, x + 28, y + 22, kind);
  if (dead) {
    drawWithered(ctx, kind, stage, x, y);
    ctx.restore();
    return;
  }
  if (stage >= 4 && ripeGlow > 0) {
    ctx.globalAlpha = 0.22 * ripeGlow;
    blob(ctx, x, y, 30, '#fff3b0');
    ctx.globalAlpha = 1;
  }
  if (stage === 0) {
    // a fresh mound with the seed showing
    ctx.fillStyle = 'rgba(60, 35, 18, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 16, 7, 0, 0, TAU);
    ctx.fill();
    blob(ctx, x, y + 6, 3.5, '#f1dfb4');
    ctx.restore();
    return;
  }
  DRAW[kind](ctx, stage, x, y, sway, t);
  ctx.restore();
}

const DRAW = {
  radish(ctx, stage, x, y, sway) {
    if (stage === 1) return sprout(ctx, x, y + 8, PALETTE.leaf, 12, sway);
    const n = stage === 2 ? 4 : 6;
    const len = stage === 2 ? 20 : 26;
    if (stage >= 3) {
      // the root's shoulder pushes up through the soil
      const r = stage === 4 ? 13 : 8;
      blob(ctx, x, y + 12, r, CROP_COLOR.radish);
      ctx.fillStyle = '#f6e9ee';
      ctx.beginPath();
      ctx.ellipse(x, y + 12 + r * 0.85, r * 0.35, r * 0.4, 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < n; i++) leaf(ctx, x, y + 6, len, 9, -1.2 + (i / (n - 1)) * 2.4 + sway, i % 2 ? PALETTE.leaf : PALETTE.leafDark);
  },
  lettuce(ctx, stage, x, y, sway) {
    if (stage === 1) return sprout(ctx, x, y + 8, PALETTE.leafLight, 11, sway);
    const r = [0, 0, 15, 21, 28][stage];
    const rings = stage + 1;
    for (let i = 0; i < rings; i++) {
      const rr = r * (1 - i / rings);
      ctx.beginPath();
      for (let k = 0; k <= 16; k++) {
        const a = (k / 16) * TAU;
        const wob = 1 + 0.12 * Math.sin(a * 5 + i);
        const px = x + Math.cos(a) * rr * wob;
        const py = y + 4 + Math.sin(a) * rr * wob * 0.8;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.fillStyle = i % 2 ? '#c4e57a' : i === 0 ? '#6fae35' : '#9ccf4a';
      ctx.fill();
    }
  },
  bean(ctx, stage, x, y, sway) {
    if (stage === 1) return sprout(ctx, x, y + 8, PALETTE.leaf, 13, sway);
    // a cane, and the vine twining up it
    const h = [0, 0, 34, 50, 56][stage];
    ctx.fillStyle = '#c9a26b';
    ctx.fillRect(x - 2, y + 14 - h - 4, 4, h + 6);
    ctx.strokeStyle = PALETTE.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 20; k++) {
      const yy = y + 14 - (k / 20) * h;
      const xx = x + Math.sin(k * 0.9) * 6;
      if (k === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    for (let k = 1; k < stage * 2 + 1; k++) {
      const yy = y + 14 - (k / (stage * 2 + 1)) * h;
      leaf(ctx, x + (k % 2 ? 4 : -4), yy, 13, 7, (k % 2 ? 1.2 : -1.2) + sway, k % 2 ? PALETTE.leaf : PALETTE.leafDark);
    }
    if (stage === 3) for (let k = 0; k < 3; k++) blob(ctx, x + (k % 2 ? 9 : -9), y - 4 - k * 12, 3.5, CROP_COLOR.bean);
    if (stage === 4) {
      ctx.strokeStyle = '#4f8f2a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const px = x + (k % 2 ? 10 : -10);
        const py = y - 26 + k * 10;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + (k % 2 ? 4 : -4), py + 9, px + (k % 2 ? 1 : -1), py + 18);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
  },
  carrot(ctx, stage, x, y, sway) {
    if (stage === 1) return sprout(ctx, x, y + 8, PALETTE.leaf, 10, sway);
    const n = stage + 2;
    const len = 14 + stage * 6;
    if (stage >= 3) {
      ctx.fillStyle = CROP_COLOR.carrot;
      ctx.beginPath();
      const w = stage === 4 ? 10 : 6;
      ctx.moveTo(x - w, y + 8);
      ctx.lineTo(x + w, y + 8);
      ctx.lineTo(x, y + 8 + w * 1.6);
      ctx.closePath();
      ctx.fill();
    }
    // feathery fronds: a stem with little leaflets
    ctx.strokeStyle = '#4f9a32';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < n; i++) {
      const a = -0.9 + (i / (n - 1)) * 1.8 + sway;
      const ex = x + Math.sin(a) * len;
      const ey = y + 8 - Math.cos(a) * len;
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      for (let k = 1; k <= 3; k++) {
        const fx = x + Math.sin(a) * len * (k / 3.2);
        const fy = y + 8 - Math.cos(a) * len * (k / 3.2);
        blob(ctx, fx + 3, fy, 2.2, '#6cb83f');
        blob(ctx, fx - 3, fy, 2.2, '#6cb83f');
      }
    }
  },
  sunflower(ctx, stage, x, y, sway, t) {
    if (stage === 1) return sprout(ctx, x, y + 8, PALETTE.leafLight, 15, sway);
    const h = [0, 0, 26, 44, 56][stage];
    ctx.strokeStyle = '#5b8f2c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.lineTo(x + sway * 30, y + 16 - h);
    ctx.stroke();
    leaf(ctx, x, y + 2, 18, 11, -1.0 + sway, PALETTE.leaf);
    leaf(ctx, x, y - 8, 18, 11, 1.0 + sway, PALETTE.leafDark);
    const hx = x + sway * 30;
    const hy = y + 16 - h;
    if (stage === 3) {
      blob(ctx, hx, hy, 7, '#7fae3e');
      blob(ctx, hx, hy, 4, '#f2c12e');
    }
    if (stage === 4) {
      const petals = 14;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * TAU + Math.sin(t * 0.5) * 0.05;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 ? '#f2c12e' : '#f7d45a';
        ctx.beginPath();
        ctx.ellipse(0, -15, 4.5, 9, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      blob(ctx, hx, hy, 10, '#6b3d1c');
      ctx.fillStyle = '#4a2810';
      for (let i = 0; i < 7; i++) ctx.fillRect(hx - 6 + (i * 5) % 12, hy - 6 + Math.floor(i / 3) * 5, 2, 2);
    }
  },
  pumpkin(ctx, stage, x, y, sway) {
    if (stage === 1) return sprout(ctx, x, y + 8, PALETTE.leaf, 14, sway);
    // a sprawling vine of broad leaves
    ctx.strokeStyle = '#4f8f2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 18);
    ctx.bezierCurveTo(x - 10, y - 10, x + 12, y + 26, x + 28, y - 6);
    ctx.stroke();
    const leaves = stage === 2 ? 3 : 5;
    for (let i = 0; i < leaves; i++) {
      const lx = x - 22 + (i / (leaves - 1)) * 44;
      const ly = y + 6 + Math.sin(i * 2.1) * 10;
      blob(ctx, lx, ly - 6, stage === 2 ? 9 : 11, i % 2 ? PALETTE.leaf : PALETTE.leafDark);
      blob(ctx, lx + 5, ly - 10, stage === 2 ? 6 : 8, i % 2 ? PALETTE.leafDark : PALETTE.leaf);
    }
    if (stage === 3) {
      blob(ctx, x + 6, y + 10, 9, '#8fbf4a');
      // the big yellow five-petalled flower
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - Math.PI / 2;
        blob(ctx, x - 4 + Math.cos(a) * 5, y - 14 + Math.sin(a) * 5, 4.5, '#f6c431');
      }
      blob(ctx, x - 4, y - 14, 3, '#e08a12');
    }
    if (stage === 4) {
      const r = 20;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.ellipse(x + k * 7, y + 10, r * 0.42, r * 0.8, 0, 0, TAU);
        ctx.fillStyle = Math.abs(k) === 2 ? '#c95f12' : k === 0 ? '#f39a32' : '#e27a1c';
        ctx.fill();
      }
      ctx.fillStyle = '#5b3d1a';
      ctx.fillRect(x - 2, y - 8, 4, 7);
    }
  },
};

function drawWithered(ctx, kind, stage, x, y) {
  ctx.strokeStyle = '#8a6a3d';
  ctx.lineWidth = 2;
  const h = 8 + Math.max(1, stage) * 6;
  ctx.beginPath();
  ctx.moveTo(x, y + 12);
  ctx.quadraticCurveTo(x + 4, y, x + 12, y + 14 - h * 0.4);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(x + 2 + i * 4, y + 8 - i * 3);
    ctx.rotate(1.2 + i * 0.4);
    ctx.fillStyle = i % 2 ? '#a8844d' : '#93703f';
    ctx.beginPath();
    ctx.ellipse(0, -6, 3, 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

/** A small icon of a crop's harvest, for the seed bag and the basket. */
export function drawProduce(ctx, kind, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  switch (kind) {
    case 'radish':
      leaf(ctx, 0, -6, 10, 5, -0.4, PALETTE.leaf);
      leaf(ctx, 0, -6, 10, 5, 0.4, PALETTE.leafDark);
      blob(ctx, 0, 2, 8, CROP_COLOR.radish);
      blob(ctx, 0, 9, 2.5, '#f6e9ee');
      break;
    case 'lettuce':
      blob(ctx, 0, 0, 11, '#6fae35');
      blob(ctx, 0, 0, 7.5, '#9ccf4a');
      blob(ctx, 0, 0, 4, '#c4e57a');
      break;
    case 'bean':
      ctx.strokeStyle = '#4f8f2a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.quadraticCurveTo(6, -4, 6, 10);
      ctx.stroke();
      ctx.lineCap = 'butt';
      break;
    case 'carrot':
      ctx.fillStyle = CROP_COLOR.carrot;
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(6, -4);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      leaf(ctx, 0, -4, 9, 3, -0.5, '#5fae35');
      leaf(ctx, 0, -4, 9, 3, 0.5, '#5fae35');
      break;
    case 'sunflower':
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.rotate((i / 10) * TAU);
        ctx.fillStyle = '#f2c12e';
        ctx.beginPath();
        ctx.ellipse(0, -8, 3, 5, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      blob(ctx, 0, 0, 5.5, '#6b3d1c');
      break;
    case 'pumpkin':
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(k * 5, 2, 5.5, 9, 0, 0, TAU);
        ctx.fillStyle = k === 0 ? '#f39a32' : '#e27a1c';
        ctx.fill();
      }
      ctx.fillStyle = '#5b3d1a';
      ctx.fillRect(-1.5, -10, 3, 5);
      break;
  }
  ctx.restore();
}
