// A seeded random source (xorshift32), so a seed always deals the same summer: the same weather,
// the same market days. Only the season plan draws from it, never the drawing code.

export function seededRandom(seed) {
  let x = (seed >>> 0) || 0x2f6b1d;
  const float = () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
  return {
    float,
    between: (lo, hi) => lo + Math.floor(float() * (hi - lo + 1)),
    choose: (items) => items[Math.floor(float() * items.length)],
    weighted(table) {
      const total = Object.values(table).reduce((a, b) => a + b, 0);
      let r = float() * total;
      for (const [k, w] of Object.entries(table)) {
        r -= w;
        if (r < 0) return k;
      }
      return Object.keys(table)[0];
    },
  };
}
