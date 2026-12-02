// A season of Plotwise: the plot of beds, the gardener's day (energy, the can, the tool in hand),
// the seed and harvest inventory, and the night that turns the day. Every player action is a
// function here that returns a short message and leaves events (for sound and sparkle) in
// game.events; nothing here draws or reads a device.
import { CROPS, CROP_ORDER, PLOT, SEASON, SOIL } from './config.js';
import { clearDead, emptyBed, growNight, harvest, isRipe, plant } from './crops.js';
import { basketValue, buySeed, sellAll, sellCrop } from './market.js';
import { planSeason, weatherOn } from './season.js';

export const TOOLS = ['can', 'seed', 'compost', 'hand'];
export const TOOL_NAMES = { can: 'Watering can', seed: 'Seed bag', compost: 'Compost', hand: 'Hands' };

export const PHASE_DAY = 'day';
export const PHASE_NIGHT = 'night';
export const PHASE_END = 'end';

export function createGame(seed) {
  const beds = [];
  for (let i = 0; i < PLOT.cols * PLOT.rows; i++) beds.push(emptyBed());
  return {
    seed,
    season: planSeason(seed),
    day: 1,
    phase: PHASE_DAY,
    coins: SEASON.startCoins,
    energy: SEASON.energy,
    can: SEASON.canSize,
    tool: 'seed',
    seedKind: 'radish',
    seeds: { radish: 8, lettuce: 4, bean: 2, carrot: 3, sunflower: 0, pumpkin: 0 },
    basket: {},
    compost: 2,
    beds,
    soldToday: {},
    cursor: { col: 0, row: 0 },
    report: [`Day 1 of the ${SEASON.name}. Plant something, water it, and sleep.`],
    message: '',
    events: [],
    stats: { harvested: {}, earned: 0, spent: 0, lost: 0, actions: 0 },
    final: null,
  };
}

export function bedAt(game, col, row) {
  if (col < 0 || row < 0 || col >= PLOT.cols || row >= PLOT.rows) return null;
  return game.beds[row * PLOT.cols + col];
}

function say(game, msg) {
  game.message = msg;
  return msg;
}

function spend(game) {
  if (game.energy <= 0) return false;
  game.energy--;
  game.stats.actions++;
  return true;
}

/** The tool in hand used on the bed at (col, row): harvest and clearing come first, whatever the tool. */
export function useAt(game, col, row) {
  if (game.phase !== PHASE_DAY) return '';
  const bed = bedAt(game, col, row);
  if (!bed) return '';
  game.cursor = { col, row };
  if (game.energy <= 0) return say(game, 'Too tired for that. Sleep to end the day (Enter).');
  if (isRipe(bed)) {
    spend(game);
    const got = harvest(bed);
    game.basket[got.kind] = (game.basket[got.kind] ?? 0) + got.count;
    game.stats.harvested[got.kind] = (game.stats.harvested[got.kind] ?? 0) + got.count;
    game.compost += got.compost;
    game.events.push({ type: 'harvest', col, row, kind: got.kind, count: got.count });
    return say(game, `Picked ${got.count} ${CROPS[got.kind].name.toLowerCase()}${got.count > 1 ? 's' : ''}.`);
  }
  if (bed.dead) {
    spend(game);
    game.compost += clearDead(bed);
    game.events.push({ type: 'clear', col, row });
    return say(game, 'Cleared the dead plant onto the compost heap.');
  }
  if (game.tool === 'can') {
    if (game.can <= 0) return say(game, 'The can is empty. Refill it at the well.');
    if (bed.wet >= SOIL.maxWet) return say(game, 'That bed is already soaked.');
    spend(game);
    game.can--;
    bed.wet = Math.min(SOIL.maxWet, bed.wet + SOIL.waterAdds);
    game.events.push({ type: 'water', col, row });
    return say(game, bed.crop ? `Watered the ${CROPS[bed.crop].name.toLowerCase()}.` : 'Watered the bare soil.');
  }
  if (game.tool === 'seed') {
    if (bed.crop) return say(game, 'Something is already growing there.');
    const kind = game.seedKind;
    if (!game.seeds[kind]) return say(game, `No ${CROPS[kind].name.toLowerCase()} seed left. Buy a packet.`);
    spend(game);
    game.seeds[kind]--;
    plant(bed, kind);
    game.events.push({ type: 'plant', col, row, kind });
    const left = SEASON.days - game.day;
    const warn = CROPS[kind].days > left ? ' It may not ripen before the season ends.' : '';
    return say(game, `Sowed ${CROPS[kind].name.toLowerCase()}: ripe in ${CROPS[kind].days} watered nights.${warn}`);
  }
  if (game.tool === 'compost') {
    if (game.compost <= 0) return say(game, 'The compost heap is empty. Harvests and dead plants feed it.');
    if (bed.rich >= SOIL.maxRich) return say(game, 'That soil is as rich as it gets.');
    spend(game);
    game.compost--;
    bed.rich = Math.min(SOIL.maxRich, bed.rich + SOIL.compostAdds);
    game.events.push({ type: 'compost', col, row });
    return say(game, 'Dug compost into the bed.');
  }
  return say(game, 'Nothing to pick here yet.');
}

export function refillCan(game) {
  if (game.phase !== PHASE_DAY) return '';
  game.can = SEASON.canSize;
  game.tool = 'can';
  game.events.push({ type: 'refill' });
  return say(game, 'Filled the can at the well.');
}

export function selectTool(game, tool) {
  game.tool = tool;
  return say(game, `${TOOL_NAMES[tool]} in hand.`);
}

export function selectSeed(game, kind) {
  game.seedKind = kind;
  game.tool = 'seed';
  return say(game, `${CROPS[kind].name} seed in hand (${game.seeds[kind] ?? 0} left).`);
}

export function cycleSeed(game, dir) {
  const i = CROP_ORDER.indexOf(game.seedKind);
  return selectSeed(game, CROP_ORDER[(i + dir + CROP_ORDER.length) % CROP_ORDER.length]);
}

export function buy(game, kind) {
  if (game.phase !== PHASE_DAY) return '';
  if (!buySeed(game, kind)) return say(game, `Not enough coins for ${CROPS[kind].name.toLowerCase()} seed (${CROPS[kind].seed}).`);
  game.events.push({ type: 'buy', kind });
  game.seedKind = kind;
  game.tool = 'seed';
  return say(game, `Bought ${CROPS[kind].name.toLowerCase()} seed: ${game.seeds[kind]} in the bag.`);
}

export function sell(game, kind) {
  if (game.phase !== PHASE_DAY) return '';
  const earned = kind ? sellCrop(game, kind) : sellAll(game);
  if (!earned) return say(game, 'Nothing in the basket to sell.');
  game.events.push({ type: 'sell', earned });
  return say(game, `Sold for ${earned} coins.`);
}

/** Ends the day: the night's weather passes over every bed, and the morning report says what it did. */
export function sleep(game) {
  if (game.phase !== PHASE_DAY) return;
  const weather = weatherOn(game.season, game.day);
  const counts = {};
  for (const bed of game.beds) {
    const what = growNight(bed, weather);
    if (what) counts[what] = (counts[what] ?? 0) + 1;
  }
  game.stats.lost += (counts.died ?? 0) + (counts.bolted ?? 0);
  const lines = [nightLine(weather)];
  const grew = (counts.grew ?? 0) + (counts.ripened ?? 0);
  if (grew) lines.push(`${plural(grew, 'crop')} grew${counts.ripened ? `, ${counts.ripened} now ripe to pick` : ''}.`);
  if (counts.thirsty) lines.push(`${plural(counts.thirsty, 'crop')} went thirsty: water ${counts.thirsty === 1 ? 'it' : 'them'} today or lose ${counts.thirsty === 1 ? 'it' : 'them'}.`);
  if (counts.died) lines.push(`${plural(counts.died, 'crop')} dried out.`);
  if (counts.bolted) lines.push(`${plural(counts.bolted, 'lettuce')} bolted in the heat.`);
  if (counts.starved) lines.push(`${plural(counts.starved, 'crop')} sat still in poor soil: dig in compost.`);
  game.day++;
  game.energy = SEASON.energy;
  game.soldToday = {};
  game.message = '';
  game.events.push({ type: 'sleep', weather });
  if (game.day > SEASON.days) {
    endSeason(game);
    return;
  }
  game.phase = PHASE_NIGHT;
  game.report = lines;
}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function nightLine(weather) {
  return {
    sun: 'A warm, clear night. The soil dried a little.',
    cloud: 'A mild, cloudy night. The soil kept its water.',
    rain: 'Rain overnight! Every bed is soaked.',
    heat: 'A hot night. The soil dried fast.',
  }[weather];
}

/** The morning after: back to the day. */
export function wake(game) {
  if (game.phase === PHASE_NIGHT) game.phase = PHASE_DAY;
}

function endSeason(game) {
  const leftover = basketValue(game);
  game.day = SEASON.days;
  game.phase = PHASE_END;
  const score = game.coins + leftover;
  const medal = SEASON.medals.find((m) => score >= m.at)?.name ?? null;
  game.final = { score, leftover, medal };
  game.events.push({ type: 'end', score });
}

export function score(game) {
  return game.final ? game.final.score : game.coins + basketValue(game);
}
