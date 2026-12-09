// Pure game logic. No DOM. Used by the UI and the headless simulator.
(function (g) {
  const WB = g.WB = g.WB || {};
  WB.deepClone = o => JSON.parse(JSON.stringify(o));
  WB.newGrid = (cfg, rng, mode) => newGrid(cfg, rng, mode);

  function symList(cfg) { return cfg.symbols.concat([cfg.scatter]); }

  // prev: symbol id of the neighbouring cell above (stacking = same symbol repeated in a column, [OURS] strip-correlation model)
  function randSym(cfg, rng, mode, reel, prev) {
    const w = cfg.weights[mode][reel];
    let id;
    const q = cfg.stack[mode];
    if (prev && prev !== cfg.scatter && q > 0 && rng.next() < q) id = prev; else id = symList(cfg)[rng.pick(w)];
    let gold = false;
    if (id !== cfg.scatter && id !== cfg.wild && cfg.goldReels.includes(reel)) {
      gold = (mode === 'fs' && reel === cfg.freeSpins.fsGoldReel) ? true : rng.next() < cfg.goldChance;
    }
    return { sym: id, gold };
  }

  // grid[reel][row], row 0 = top
  function newGrid(cfg, rng, mode) {
    const g2 = [];
    for (let r = 0; r < cfg.grid.reels; r++) {
      const col = [];
      for (let y = 0; y < cfg.grid.rows; y++) col.push(randSym(cfg, rng, mode, r, y ? col[y - 1].sym : null));
      g2.push(col);
    }
    return g2;
  }

  function evalWays(cfg, grid) {
    const wins = []; const cells = new Set();
    for (const sym of cfg.symbols) {
      let ways = 1, len = 0; const counts = [];
      for (let r = 0; r < cfg.grid.reels; r++) {
        let n = 0;
        for (let y = 0; y < cfg.grid.rows; y++) { const c = grid[r][y]; if (c.sym === sym || c.sym === cfg.wild) n++; }
        if (!n) break;
        counts.push(n); ways *= n; len++;
      }
      if (len >= cfg.minMatch) {
        const payUnits = cfg.pay[sym][Math.min(len, 5) - 3];
        wins.push({ sym, len, ways, units: payUnits * ways });
        for (let r = 0; r < len; r++) for (let y = 0; y < cfg.grid.rows; y++) {
          const c = grid[r][y]; if (c.sym === sym || c.sym === cfg.wild) cells.add(r * 100 + y);
        }
      }
    }
    return { wins, cells };
  }

  function nextMult(m, cfgM) { // m = {value, idx}
    if (cfgM.ladder) { const i = Math.min(m.idx + 1, cfgM.ladder.length - 1); return { idx: i, value: cfgM.ladder[i] }; }
    let v = m.value + cfgM.step; if (cfgM.cap) v = Math.min(v, cfgM.cap);
    return { idx: m.idx + 1, value: v };
  }
  function startMult(cfgM) { return cfgM.ladder ? { idx: 0, value: cfgM.ladder[0] } : { idx: 0, value: cfgM.start }; }

  // One paid spin (main or free). Returns a full replay record for the UI.
  // opts: { mode:'base'|'fs', mult (carry-in for FS), grid (forced), betTotal }
  WB.playSpin = function (cfg, rng, opts) {
    const mode = opts.mode || 'base';
    const mCfg = cfg.multiplier[mode];
    let mult = (mode === 'fs' && mCfg.persist && opts.mult) ? opts.mult : startMult(mCfg);
    let grid = opts.grid ? WB.deepClone(opts.grid) : newGrid(cfg, rng, mode);
    const rec = { mode, initial: WB.deepClone(grid), steps: [], scatters: 0, totalUnits: 0, multStart: mult };
    // scatter count on the initial grid
    const scat = gr => { let n = 0; for (const col of gr) for (const c of col) if (c.sym === cfg.scatter) n++; return n; };
    rec.scatters = scat(grid);
    let maxScat = rec.scatters;
    for (let guard = 0; guard < 200; guard++) {
      const ev = evalWays(cfg, grid);
      if (!ev.wins.length) break;
      const stepUnits = ev.wins.reduce((a, w) => a + w.units, 0);
      const stepWinUnits = stepUnits * mult.value;
      rec.totalUnits += stepWinUnits;
      // gold -> wild, remove the rest
      const toWild = [], removed = [];
      for (const key of ev.cells) {
        const r = Math.floor(key / 100), y = key % 100, c = grid[r][y];
        if (c.gold && c.sym !== cfg.wild) toWild.push({ r, y }); else removed.push({ r, y });
      }
      const multBefore = mult; mult = nextMult(mult, mCfg);
      const before = WB.deepClone(grid);
      // apply: gold -> wild (stays), removed cells vanish, gravity, refill
      for (const { r, y } of toWild) grid[r][y] = { sym: cfg.wild, gold: false, fromGold: true };
      const moves = [], spawns = [];
      for (let r = 0; r < cfg.grid.reels; r++) {
        const rem = new Set(removed.filter(c => c.r === r).map(c => c.y));
        const keep = [];
        for (let y = 0; y < cfg.grid.rows; y++) if (!rem.has(y)) keep.push({ cell: grid[r][y], from: y });
        const nNew = cfg.grid.rows - keep.length;
        const col = [];
        for (let i = 0; i < nNew; i++) { const c = randSym(cfg, rng, mode, r, i ? col[i - 1].sym : null); col.push(c); spawns.push({ r, y: i, ...c }); }
        keep.forEach((k, i) => { const to = nNew + i; col.push(k.cell); if (k.from !== to) moves.push({ r, from: k.from, to }); });
        grid[r] = col;
      }
      // wild spread [OURS, from reference clip]: a Wild already on the board after the refill may turn other tiles into Wilds
      let spread = null; const afterRefill = cfg.wildSpread && cfg.wildSpread.enabled ? WB.deepClone(grid) : null;
      if (afterRefill) {
        const ws = [], pool = [];
        for (let r = 0; r < cfg.grid.reels; r++) for (let y = 0; y < cfg.grid.rows; y++) { const c = grid[r][y]; if (c.sym === cfg.wild) ws.push({ r, y }); else if (c.sym !== cfg.scatter) pool.push({ r, y }); }
        if (ws.length && pool.length && rng.next() < cfg.wildSpread.chance) {
          const n = Math.min(pool.length, cfg.wildSpread.min + rng.int(cfg.wildSpread.max - cfg.wildSpread.min + 1)), to = [];
          for (let i = 0; i < n; i++) { const k = rng.int(pool.length), t = pool.splice(k, 1)[0]; to.push(t); grid[t.r][t.y] = { sym: cfg.wild, gold: false, fromSpread: true }; }
          spread = { from: ws[rng.int(ws.length)], to };
        }
      }
      if (cfg.scatterCountsOnCascade) { const s = scat(grid); if (s > maxScat) maxScat = s; rec.scatters = Math.max(rec.scatters, s); }
      rec.steps.push({ before, wins: ev.wins, cells: [...ev.cells].map(k => ({ r: Math.floor(k / 100), y: k % 100 })),
        stepUnits, multUsed: multBefore.value, stepWinUnits, multAfter: mult.value, toWild, removed, moves, spawns, spread, afterRefill, after: WB.deepClone(grid) });
    }
    rec.final = grid; rec.multEnd = mult;
    rec.scatters = Math.max(rec.scatters, maxScat);
    return rec;
  };

  // Full round (main spin + any free-spins feature). betTotal in currency; returns record + totals (in x bet).
  WB.playRound = function (cfg, rng, opts) {
    opts = opts || {};
    const unit = 1 / cfg.payUnitDivisor;           // units -> x bet
    const cap = cfg.maxWinX;
    const main = WB.playSpin(cfg, rng, { mode: 'base', grid: opts.forceGrid });
    const out = { main, free: [], baseX: main.totalUnits * unit, fsX: 0, triggered: false, retriggers: 0, fsSpinsAwarded: 0, capped: false };
    const T = cfg.freeSpins;
    const awards = n => T.spins + (n - T.trigger) * T.extraScatterSpins;
    let forced = opts.forceFS && main.scatters < T.trigger ? true : false;
    if (main.scatters >= T.trigger || forced) {
      out.triggered = true; let left = forced && main.scatters < T.trigger ? T.spins : awards(main.scatters); out.fsSpinsAwarded = left; out.fsInitial = left;
      let mult = startMult(cfg.multiplier.fs);
      let guardN = 0;
      while (left > 0 && guardN++ < T.maxSpins) {
        left--;
        const sp = WB.playSpin(cfg, rng, { mode: 'fs', mult, grid: (guardN === 1 && opts.forceRetrig) ? opts.forceRetrig : undefined });
        mult = sp.multEnd;
        out.fsX += sp.totalUnits * unit;
        sp.spinsLeftAfter = left;
        if (T.retrigger && sp.scatters >= T.trigger) { const add = awards(sp.scatters); left += add; out.fsSpinsAwarded += add; out.retriggers++; sp.retrigAdded = add; sp.spinsLeftAfter = left; }
        out.free.push(sp);
        if ((out.baseX + out.fsX) >= cap) { out.capped = true; break; }
      }
    }
    out.totalX = Math.min(out.baseX + out.fsX, cap);
    if (out.baseX + out.fsX > cap) out.capped = true;
    return out;
  };

  WB.tierFor = function (cfg, x) { for (const t of cfg.tiers) if (x >= t.min) return t.name; return null; };
})(typeof globalThis !== 'undefined' ? globalThis : window);
