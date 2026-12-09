// Variant levers: shallow overrides on top of the baseline config. Engine is unchanged.
(function (g) {
  const WB = g.WB = g.WB || {};
  WB.variants = {
    A: { name: 'A · Baseline (1:1)', tests: 'Reference rules exactly as published: x1, +1 per winning cascade; FS x1, +1, persists.', patch: {} },
    B: { name: 'B · Hot start FS', tests: 'Aztec-style free spins: x2 start, +2 per cascade. Tests whether a stronger FS opening lifts excitement (RTP NOT re-balanced).',
         patch: { multiplier: { fs: { start: 2, step: 2 } } } },
    C: { name: 'C · Capped ladder', tests: 'Super Ace/Mahjong-style ladder: base x1/2/3/5, FS x2/4/6/10. Lower variance, readable (RTP NOT re-balanced).',
         patch: { multiplier: { base: { ladder: [1, 2, 3, 5] }, fs: { ladder: [2, 4, 6, 10] } } } }
  };
  function merge(t, p) { for (const k in p) { if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k])) { t[k] = t[k] || {}; merge(t[k], p[k]); } else t[k] = p[k]; } return t; }
  WB.applyVariant = function (id) { const c = WB.deepClone(WB.config); merge(c, WB.variants[id].patch); return c; };
})(typeof globalThis !== 'undefined' ? globalThis : window);
