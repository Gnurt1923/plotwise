// A scripted gardener that plays a season through the same actions a player has (useAt, buy,
// sell, refillCan, sleep). It stages the screenshot scenes and checks the balance: it picks what
// is ripe, sells what the market wants, waters what will be dry tonight, feeds poor beds, and sows
// the crop that pays best for the days the season has left.
import { CROPS, CROP_ORDER, PLOT, SEASON } from './config.js';
import { isRipe } from './crops.js';
import { bedAt, buy, refillCan, selectSeed, selectTool, sell, sleep, useAt, wake } from './game.js';
import { demandOn, weatherOn } from './season.js';

/** Plays the actions of one day, short of sleeping. `skill` 0..1 is how much of the day it uses. */
export function playDay(game, skill = 1) {
  wake(game);
  const budget = () => game.energy > SEASON.energy * (1 - skill);
  const beds = [];
  for (let row = 0; row < PLOT.rows; row++) for (let col = 0; col < PLOT.cols; col++) beds.push({ col, row, bed: bedAt(game, col, row) });

  // pick and clear first
  for (const b of beds) if ((isRipe(b.bed) || b.bed.dead) && budget()) useAt(game, b.col, b.row);
  // sell what the market wants today, and everything that would not keep its value
  const wanted = demandOn(game.season, game.day);
  // hold a crop the forecast says the market will want in the next two days
  const soon = [demandOn(game.season, game.day + 1), demandOn(game.season, game.day + 2)];
  for (const kind of Object.keys(game.basket)) if (kind === wanted || !soon.includes(kind)) sell(game, kind);

  // water what tonight's weather would leave dry
  // (a crop grows on the moisture it has at nightfall; a heatwave wants two)
  const tonight = weatherOn(game.season, game.day);
  if (tonight !== 'rain') {
    selectTool(game, 'can');
    const need = tonight === 'heat' ? 2 : 1;
    const thirsty = beds.filter((b) => b.bed.crop && !b.bed.dead && b.bed.wet < need);
    thirsty.sort((a, b) => a.bed.wet - b.bed.wet);
    for (const b of thirsty) {
      if (!budget()) break;
      if (game.can <= 0) refillCan(game);
      useAt(game, b.col, b.row);
    }
  }
  // feed the poorest beds
  selectTool(game, 'compost');
  for (const b of beds) if (game.compost > 0 && b.bed.rich <= 0 && budget()) useAt(game, b.col, b.row);

  // sow the empty beds with the best crop for the time left
  const left = SEASON.days - game.day;
  const empty = beds.filter((b) => !b.bed.crop);
  for (const b of empty) {
    if (!budget() || game.energy < 3) break;
    const kind = chooseCrop(game, left, b.bed);
    if (!kind) break;
    // seed is bought three packets at a time
    if (!game.seeds[kind]) {
      if (!buy(game, kind).startsWith('Bought')) continue;
      for (let i = 0; i < 2 && game.coins >= CROPS[kind].seed * 4; i++) buy(game, kind);
    }
    selectSeed(game, kind);
    useAt(game, b.col, b.row);
    // a new bed starts dry unless it is watered
    if (b.bed.wet < 1 && budget()) {
      selectTool(game, 'can');
      if (game.can <= 0) refillCan(game);
      useAt(game, b.col, b.row);
    }
  }
  selectTool(game, 'can');
}

function chooseCrop(game, left, bed) {
  let best = null;
  let bestRate = 0;
  for (const kind of CROP_ORDER) {
    const spec = CROPS[kind];
    if (spec.days + 1 > left) continue;
    if (spec.needsRich && bed.rich < spec.needsRich) continue;
    if (game.coins < spec.seed && !game.seeds[kind]) continue;
    const picks = spec.regrow ? 1 + Math.floor((left - spec.days) / spec.regrow) : 1;
    const value = spec.sell * picks - spec.seed;
    const rate = value / Math.min(left, spec.days + (spec.regrow ? left - spec.days : 0));
    // a little variety, so the plot is not a monoculture
    const owned = game.beds.filter((b) => b.crop === kind).length;
    const r = rate / (1 + owned * 0.12);
    if (r > bestRate) {
      bestRate = r;
      best = kind;
    }
  }
  return best;
}

/** Plays whole days until `until(game)` or the season's end. */
export function playSeason(game, { skill = 1, until = null } = {}) {
  while (game.phase !== 'end') {
    playDay(game, skill);
    if (until && until(game)) return game;
    sleep(game);
  }
  return game;
}
