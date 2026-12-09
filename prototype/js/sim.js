// Headless simulator (browser + node). Reports RTP split, hit rate, FS rate, tiers, max win.
(function (g) {
  const WB = g.WB = g.WB || {};
  WB.simulate = function (cfg, n, seed, onProgress) {
    const rng = WB.makeRng(seed);
    const s = { n, bet: 0, win: 0, base: 0, fs: 0, hits: 0, baseHits: 0, fsTrig: 0, retrig: 0, fsSpins: 0, max: 0, capped: 0, big: 0, mega: 0, smega: 0, sumsq: 0, zero: 0, sBig: 0, sMega: 0, sSuper: 0, paid: 0 };
    const tierSpin = x => { s.paid++; if (x >= 50) s.sSuper++; else if (x >= 35) s.sMega++; else if (x >= 20) s.sBig++; };
    for (let i = 0; i < n; i++) {
      const r = WB.playRound(cfg, rng);
      s.bet += 1; s.win += r.totalX; s.base += r.baseX; s.fs += r.fsX; s.sumsq += r.totalX * r.totalX;
      if (r.totalX > 0) s.hits++; if (r.baseX > 0) s.baseHits++;
      if (r.triggered) { s.fsTrig++; s.fsSpins += r.free.length; s.retrig += r.retriggers; }
      if (r.totalX > s.max) s.max = r.totalX; if (r.capped) s.capped++;
      tierSpin(r.main.totalUnits / cfg.payUnitDivisor); for (const sp of r.free) tierSpin(sp.totalUnits / cfg.payUnitDivisor);
      const t = r.totalX; if (t >= 50) s.smega++; else if (t >= 35) s.mega++; else if (t >= 20) s.big++;
      if (onProgress && (i % 20000 === 0)) onProgress(i / n);
    }
    const mean = s.win / n, varr = s.sumsq / n - mean * mean;
    return { spins: n, seed, rtp: s.win / n, rtpBase: s.base / n, rtpFS: s.fs / n, hitRate: s.hits / n, baseHitRate: s.baseHits / n,
      fsRate: s.fsTrig / n, fsOneIn: s.fsTrig ? n / s.fsTrig : null, avgFsSpins: s.fsTrig ? s.fsSpins / s.fsTrig : 0, retrigRate: s.fsTrig ? s.retrig / s.fsTrig : 0,
      maxWinX: s.max, capped: s.capped, big: s.big, mega: s.mega, superMega: s.smega, stdev: Math.sqrt(Math.max(varr, 0)),
      bigOneIn: s.big ? n / s.big : null, megaOneIn: s.mega ? n / s.mega : null, superMegaOneIn: s.smega ? n / s.smega : null,
      spinBigOneIn: s.sBig ? s.paid / s.sBig : null, spinMegaOneIn: s.sMega ? s.paid / s.sMega : null, spinSuperOneIn: s.sSuper ? s.paid / s.sSuper : null, paidSpins: s.paid };
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
