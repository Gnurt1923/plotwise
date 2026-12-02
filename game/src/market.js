// The village market: seed packets to buy and the basket to sell. The crop the calendar marks as
// wanted today sells for half again its price; selling a pile of one crop on one day floods the
// stall and each one past the sixth fetches a little less. Holding a harvest for its day is a choice.
import { CROPS, MARKET } from './config.js';
import { demandOn } from './season.js';

export function priceOf(game, kind) {
  const spec = CROPS[kind];
  const wanted = demandOn(game.season, game.day) === kind ? MARKET.demandBonus : 1;
  const sold = game.soldToday[kind] ?? 0;
  const glut = Math.max(MARKET.glutFloor, 1 - Math.max(0, sold - MARKET.glutAfter + 1) * MARKET.glutStep);
  return Math.round(spec.sell * wanted * glut);
}

/** Sells every `kind` in the basket at today's prices; returns the coins taken. */
export function sellCrop(game, kind) {
  let earned = 0;
  while ((game.basket[kind] ?? 0) > 0) {
    earned += priceOf(game, kind);
    game.basket[kind]--;
    game.soldToday[kind] = (game.soldToday[kind] ?? 0) + 1;
  }
  game.coins += earned;
  game.stats.earned += earned;
  return earned;
}

export function sellAll(game) {
  let earned = 0;
  for (const kind of Object.keys(game.basket)) earned += sellCrop(game, kind);
  return earned;
}

export function buySeed(game, kind) {
  const cost = CROPS[kind].seed;
  if (game.coins < cost) return false;
  game.coins -= cost;
  game.seeds[kind] = (game.seeds[kind] ?? 0) + 1;
  game.stats.spent += cost;
  return true;
}

/** What the basket would fetch at base prices: counted into the final score at the season's end. */
export function basketValue(game) {
  let v = 0;
  for (const [kind, n] of Object.entries(game.basket)) v += CROPS[kind].sell * n;
  return v;
}
