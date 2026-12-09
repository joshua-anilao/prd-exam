// Seeded RNG (mulberry32). Same seed => same spin sequence.
(function (g) {
  const WB = g.WB = g.WB || {};
  WB.makeRng = function (seed) {
    let s = (seed >>> 0) || 1;
    const rng = {
      seed,
      next() { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
      int(n) { return Math.floor(rng.next() * n); },
      pick(weights) { // weights: array of numbers -> index
        let tot = 0; for (const w of weights) tot += w;
        let r = rng.next() * tot;
        for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
        return weights.length - 1;
      }
    };
    return rng;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
