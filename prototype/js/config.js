// RULES + MATH CONFIG. Data-driven: engine reads only this. Theme lives in skin.js.
// SOURCE tags: [PG] = PG Soft official Wild Bandito Game Information PDF (v1.0 r935, 08/07/2025)
//              [OURS] = our approximation / assumption (PG does not publish it)
(function (g) {
  const WB = g.WB = g.WB || {};
  WB.config = {
    grid: { reels: 5, rows: 4 },                       // [PG] 5 reels, 4 rows
    ways: true,                                        // [PG] 1,024 ways, left to right, min 3 reels
    minMatch: 3,                                       // [PG] paytable starts at 3 of a kind
    symbols: ['P1','P2','P3','P4','A','K','Q','J','T'],// ranks only (names/art live in skin) T = "10"
    wild: 'W', scatter: 'S',
    // [PG] p9 paytable, pay per way for 3/4/5 of a kind. Unit = bet/20 (OURS: PDF gives no unit; base bet is 20)
    pay: {
      P1: [10, 25, 50], P2: [8, 20, 40], P3: [6, 15, 30], P4: [5, 10, 15],
      A: [3, 5, 12], K: [3, 5, 12], Q: [2, 4, 10], J: [1, 3, 6], T: [1, 3, 6]
    },
    payUnitDivisor: 20,                                // [OURS] see above
    goldReels: [1, 2, 3],                              // [PG] reels 2,3,4 (0-indexed)
    wildLandsOnlyFromGold: true,                       // [PG] wild created from gold frames (no natural wilds stated)
    goldOnWildAndScatter: false,                       // [PG] excluded
    // Gold-frame chance for a base symbol on reels 2-4 [OURS: tunable]
    goldChance: 0.02784,
    // Symbol weights per reel, [OURS: tuned by tools/tune.js toward PG published hit rate / RTP]
    // order: P1,P2,P3,P4,A,K,Q,J,T,S
    weights: {
      base: [[10.63,10.75,10.86,10.99,11.11,11.23,11.35,11.48,11.61,1.95],[10.63,10.75,10.86,10.99,11.11,11.23,11.35,11.48,11.61,1.95],[10.63,10.75,10.86,10.99,11.11,11.23,11.35,11.48,11.61,1.95],[10.63,10.75,10.86,10.99,11.11,11.23,11.35,11.48,11.61,1.95],[10.63,10.75,10.86,10.99,11.11,11.23,11.35,11.48,11.61,1.95]],
      fs:   [[10.39,10.56,10.74,10.92,11.1,11.29,11.47,11.66,11.86,1],[10.39,10.56,10.74,10.92,11.1,11.29,11.47,11.66,11.86,1],[10.39,10.56,10.74,10.92,11.1,11.29,11.47,11.66,11.86,1],[10.39,10.56,10.74,10.92,11.1,11.29,11.47,11.66,11.86,1],[10.39,10.56,10.74,10.92,11.1,11.29,11.47,11.66,11.86,1]]
    },
    stack: { base: 0.20, fs: 0.30 },                     // [OURS] chance a cell repeats the symbol above it (tunable)
    scatterCountsOnCascade: false,                     // [OURS] PG sheet silent; scatters counted on initial grid only
    wildRemovedWhenWins: true,                         // [PG p9] "all winning symbols explode"; [OURS] applies to wilds too
    // Multiplier model (variant lever).  [PG] base: x1 start, +1 per winning cascade; FS: x1 start, +1, no reset.
    multiplier: {
      base: { start: 1, step: 1, ladder: null, cap: null },
      fs:   { start: 1, step: 1, ladder: null, cap: null, persist: true }
    },
    freeSpins: { trigger: 3, spins: 12, extraScatterSpins: 2, retrigger: true, // [PG]
                 fsGoldReel: 2,                        // [PG] reel 3 (0-indexed 2) all gold in FS
                 maxSpins: 999 },
    wildSpread: { enabled: true, chance: 0.07, min: 1, max: 2 }, // [OURS] NOT in WB. Seen in a reference-game clip (user, 1:36-1:38): a Wild on the board converts other tiles to Wild. Applies after each refill, base and FS. Counts/chance are our guesses.
    maxWinX: 25000,                                    // [PG] advertised cap (x total bet)
    tiers: [ { name: 'SUPER MEGA WIN', min: 50 }, { name: 'MEGA WIN', min: 35 }, { name: 'BIG WIN', min: 20 } ], // [PG]
    featureBuy: { enabled: true, costX: 68 },          // [OURS] Buy Free Spins. Not in WB. Price set so RTP of a bought round ~96% (measured mean win 65.3x bet over 1.2M bought rounds after wild-spread retune)
    bet: { sizes: [0.01, 0.05, 0.1], levels: [1,2,3,4,5,6,7,8,9,10], base: 20 } // [PG]
  };
  // Variant levers = shallow overrides applied on top of the baseline (see variants.js)
})(typeof globalThis !== 'undefined' ? globalThis : window);

;(function(){ if (typeof window === "undefined") return; const WB = window.WB = window.WB || {};
  // gold number atlas (all glyphs top-aligned on a 207px cell; comma tail hangs below)
  const GL = { '+': ['plus', 207], '-': ['minus', 207], '\u2212': ['minus', 207], '\u20b1': ['peso', 207], '.': ['period', 209], ',': ['comma', 238] }, GH = { 4: 204, 5: 204, 6: 204, 7: 204, 8: 204, 9: 204 };
  // numSet: same look as numHTML, but on a count-up only the glyphs that changed get a new src (no new <img> nodes every frame)
  WB.numSet = (el, str, h) => { const gs = []; for (const ch of String(str)) { if (/[0-9]/.test(ch)) gs.push([ch, ch, GH[ch] || 207]); else if (GL[ch]) gs.push([ch, GL[ch][0], GL[ch][1]]); }
    const o = el._ng; if (!o || el.firstChild !== el._ng0 || o.length !== gs.length || el._nh !== h) { el.innerHTML = WB.numHTML(str, h); el._ng = gs; el._ng0 = el.firstChild; el._nh = h; return; }
    for (let i = 0; i < gs.length; i++) if (gs[i][1] !== o[i][1]) { const im = el.children[i]; im.style.height = (h * gs[i][2] / 207).toFixed(1) + 'px'; im.src = 'assets/art/num/' + gs[i][1] + '.webp'; im.alt = gs[i][0]; }
    el._ng = gs; };
  WB.numHTML = (str, h) => { let o = ''; for (const ch of String(str)) { let k, H; if (/[0-9]/.test(ch)) { k = ch; H = GH[ch] || 207; } else if (GL[ch]) { k = GL[ch][0]; H = GL[ch][1]; } else continue; o += `<img class="ng" style="height:${(h * H / 207).toFixed(1)}px" src="assets/art/num/${k}.webp" alt="${ch}">`; } return o; };
})();
