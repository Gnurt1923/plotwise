// How a crop lives in its bed. Each night a crop in wet soil grows a step (two in the weather it
// likes); in poor soil it grows only every other night; two dry nights in a row kill it, and a
// lettuce left short of water in a heatwave bolts. Then the night's weather dries or soaks the soil,
// and that moisture is still there tomorrow. Harvesting takes from the soil's richness (beans give
// it back), and the scraps go to the compost heap.
import { CROPS, SOIL, WEATHER } from './config.js';

export const STAGES = ['seed', 'sprout', 'leafy', 'budding', 'ripe'];

export function emptyBed() {
  return { crop: null, growth: 0, picks: 0, thirst: 0, dead: null, slow: false, wet: 1, rich: SOIL.startRich, grewTonight: false };
}

export function plant(bed, kind) {
  bed.crop = kind;
  bed.growth = 0;
  bed.picks = 0;
  bed.thirst = 0;
  bed.dead = null;
  bed.slow = false;
}

export function isRipe(bed) {
  return !!bed.crop && !bed.dead && bed.growth >= CROPS[bed.crop].days;
}

/** 0 seed, 1 sprout, 2 leafy, 3 budding, 4 ripe: what the bed looks like. */
export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (isRipe(bed)) return 4;
  const spec = CROPS[bed.crop];
  if (bed.growth === 0) return 0;
  return Math.min(3, 1 + Math.floor((bed.growth / spec.days) * 3));
}

export function nightsToRipe(bed) {
  if (!bed.crop || bed.dead) return null;
  return Math.max(0, CROPS[bed.crop].days - bed.growth);
}

/** One night in one bed; returns what happened ('grew', 'died', 'bolted', ...) for the morning report. */
export function growNight(bed, weather) {
  bed.grewTonight = false;
  let happened = null;
  if (bed.crop && !bed.dead && !isRipe(bed)) {
    const spec = CROPS[bed.crop];
    if (spec.hates === weather && bed.wet < 2) {
      bed.dead = 'bolted in the heat';
      happened = 'bolted';
    } else if (bed.wet >= 1) {
      bed.thirst = 0;
      const poor = bed.rich < (spec.needsRich ?? 1);
      bed.slow = poor ? !bed.slow : false;
      if (!poor || bed.slow) {
        bed.growth += spec.likes === weather ? 2 : 1;
        bed.growth = Math.min(bed.growth, spec.days);
        bed.grewTonight = true;
        happened = isRipe(bed) ? 'ripened' : 'grew';
      } else happened = 'starved';
    } else {
      bed.thirst++;
      if (bed.thirst >= SOIL.thirstyNights) {
        bed.dead = 'dried out';
        happened = 'died';
      } else happened = 'thirsty';
    }
  } else if (bed.crop && !bed.dead && isRipe(bed) && bed.wet < 1) {
    // a ripe crop left in dry soil spoils
    bed.thirst++;
    if (bed.thirst >= SOIL.thirstyNights + 1) {
      bed.dead = 'spoiled on the stem';
      happened = 'died';
    }
  }
  bed.wet = Math.max(0, Math.min(SOIL.maxWet, bed.wet - WEATHER[weather].dry));
  return happened;
}

/** Picks a ripe crop: returns { kind, count, compost }. */
export function harvest(bed) {
  const kind = bed.crop;
  const spec = CROPS[kind];
  const count = 1;
  bed.rich = Math.max(0, Math.min(SOIL.maxRich, bed.rich - spec.drain));
  bed.picks++;
  if (spec.regrow) {
    bed.growth = spec.days - spec.regrow;
    return { kind, count, compost: 0 };
  }
  bed.crop = null;
  bed.growth = 0;
  return { kind, count, compost: 1 };
}

export function clearDead(bed) {
  bed.crop = null;
  bed.dead = null;
  bed.growth = 0;
  return 1; // compost from the dead plant
}
