// Every tuning number of Plotwise: the season, the plot, the crops and what they pay, the soil
// and the weather. A day is one turn: you spend the day's energy on the beds, then sleep, and the
// night grows what was watered.

export const SEASON = {
  name: 'Long Summer',
  days: 24,
  startCoins: 80,
  energy: 30, // actions per day: planting, watering, harvesting and composting each cost 1
  canSize: 8, // waterings per can; refill free at the well
  medals: [
    { name: 'Gold', at: 4500 },
    { name: 'Silver', at: 3000 },
    { name: 'Bronze', at: 1500 },
  ],
};

export const PLOT = { cols: 8, rows: 5 };

/**
 * The crops. `days` is the number of watered nights to ripen; `regrow` crops keep fruiting every
 * `regrow` nights after the first pick. `seed` is its price, `sell` the base price of one harvest.
 * `likes` is the weather that grows it an extra step, `hates` the weather that can ruin it.
 */
export const CROPS = {
  radish: { name: 'Radish', days: 3, seed: 5, sell: 20, likes: 'cloud', hates: null, drain: 1 },
  lettuce: { name: 'Lettuce', days: 4, seed: 8, sell: 30, likes: 'rain', hates: 'heat', drain: 1 },
  bean: { name: 'Runner bean', days: 5, regrow: 3, seed: 14, sell: 16, likes: 'sun', hates: null, drain: -1 },
  carrot: { name: 'Carrot', days: 6, seed: 10, sell: 46, likes: 'cloud', hates: null, drain: 1 },
  sunflower: { name: 'Sunflower', days: 8, seed: 18, sell: 72, likes: 'heat', hates: null, drain: 1 },
  pumpkin: { name: 'Pumpkin', days: 11, seed: 30, sell: 135, likes: 'sun', hates: null, drain: 2, needsRich: 2 },
};

export const CROP_ORDER = ['radish', 'lettuce', 'bean', 'carrot', 'sunflower', 'pumpkin'];

export const SOIL = {
  maxWet: 3,
  waterAdds: 2,
  maxRich: 3,
  startRich: 2,
  compostAdds: 2,
  thirstyNights: 2, // a crop dies after this many nights in dry soil in a row
};

/** What a night of each weather does to the soil's moisture. */
export const WEATHER = {
  sun: { name: 'Sunny', dry: 1 },
  cloud: { name: 'Cloudy', dry: 0 },
  rain: { name: 'Rain', dry: -3 },
  heat: { name: 'Heatwave', dry: 2 },
};

export const MARKET = {
  demandBonus: 1.5, // the crop the market wants today
  glutAfter: 6, // each one sold past this many of a crop in a day sells for less
  glutStep: 0.06,
  glutFloor: 0.5,
};

export const BEST_KEY = 'plotwise.best';

export const PALETTE = {
  sky: '#f3e7c9',
  paper: '#fbf4e2',
  ink: '#3b2a1e',
  inkSoft: '#7a6250',
  line: '#d8c39a',
  soilDry: '#a9774c',
  soilWet: ['#a9774c', '#8a5b37', '#6e4529', '#55331d'],
  soilRich: '#3e2a1a',
  grass: '#9bbf6a',
  grassDark: '#7da352',
  fence: '#c9a26b',
  leaf: '#5f9a3c',
  leafDark: '#3f7a2a',
  leafLight: '#8fc45a',
  water: '#4aa3d8',
  coin: '#e0a526',
  accent: '#d9653b',
  good: '#4f8f3a',
  bad: '#c0473a',
  night: '#1f2747',
};
