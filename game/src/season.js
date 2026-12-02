// The season's plan, dealt from the seed at the start: the night weather of every day and the crop
// the market wants each day. The calendar shows the days gone, today and a three-day forecast; the
// rest stays hidden. Weather comes in spells, and the middle of summer holds a heatwave, so the
// forecast is worth reading.
import { CROP_ORDER, SEASON } from './config.js';
import { seededRandom } from './random.js';

export const FORECAST_DAYS = 3;

export function planSeason(seed) {
  const rng = seededRandom(seed);
  const weather = [];
  let spell = 'sun';
  let left = 0;
  for (let d = 1; d <= SEASON.days; d++) {
    if (left <= 0) {
      const mid = d >= 9 && d <= 16;
      spell = rng.weighted(mid ? { sun: 3, heat: 4, cloud: 1, rain: 1 } : { sun: 4, cloud: 3, rain: 3, heat: 1 });
      left = rng.between(1, spell === 'heat' ? 4 : 3);
    }
    weather.push(spell);
    left--;
  }
  // the market wants a different crop most days; a long crop is wanted near the end, when it can be ready
  const demand = [];
  for (let d = 1; d <= SEASON.days; d++) {
    const pool = d < 8 ? CROP_ORDER.slice(0, 4) : d < 16 ? CROP_ORDER.slice(0, 5) : CROP_ORDER;
    let pick = rng.choose(pool);
    if (pick === demand[d - 2]) pick = rng.choose(pool);
    demand.push(pick);
  }
  return { weather, demand };
}

/** Night weather of day `d` (1-based). */
export function weatherOn(season, d) {
  return season.weather[Math.min(d, SEASON.days) - 1];
}

export function demandOn(season, d) {
  return season.demand[Math.min(d, SEASON.days) - 1];
}

/** Whether the calendar shows day `d`'s weather when today is `today`. */
export function isForecast(d, today) {
  return d <= today + FORECAST_DAYS;
}
