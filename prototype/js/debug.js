// Debug panel: seed, variant, force feature, multiplier & weight tweaks, 100k simulation.
(function (g) {
  const WB = g.WB, S = WB.state, $ = id => document.getElementById(id), d = $('dbg');
  const pct = x => (x * 100).toFixed(2) + '%';
  d.innerHTML = `
  <b>DEBUG PANEL</b> <button class="b" id="dx" style="float:right">close</button>
  <h3>Seed (same seed = same spins)</h3><input id="dseed" value="${S.seed}" style="width:110px"> <button class="b" id="dseedb">apply &amp; reset</button>
  <div id="dtests" style="opacity:.75;margin-top:4px"></div>
  <h3>Quick triggers (closes panel and runs now)</h3>
  <button class="b" id="q1">Big Win</button><button class="b" id="q2">Mega Win</button><button class="b" id="q5">Super Mega Win</button><button class="b" id="q3">Scatter (Free Spins)</button><button class="b" id="q4">Scatter within Scatter</button><button class="b" id="q6">Gold → Wild</button><button class="b" id="q7">Wild Spread</button><button class="b" id="q8">Show Winner Notice</button>
  <h3>Force next spin</h3>
  <button class="b" id="f1">3 scatters → Free Spins</button><button class="b" id="f3">2 scatters (near-miss)</button>
  <h3>Multiplier tweak (live)</h3>
  base start <input id="mbs" type="number" step="1"> step <input id="mbt" type="number" step="1"><br>FS start <input id="mfs" type="number" step="1"> step <input id="mft" type="number" step="1"> <button class="b" id="mapply">apply</button>
  <h3>Odds tweak (live)</h3>
  scatter weight ×<input id="wsc" type="number" step="0.1" value="1"> gold chance <input id="wgc" type="number" step="0.005"> <button class="b" id="wapply">apply</button>
  <h3>Simulation (headless, current config + variant)</h3>
  spins <input id="nsim" value="100000" style="width:80px"> seed <input id="ssim" value="12345" style="width:70px"> <button class="b" id="runsim">run</button>
  <pre id="simout">PG published targets [S4]: RTP 96.73% (base 68.64 / FS 28.09), hit rate 28.74%, FS 0.40%, Big/Mega/SuperMega 1/295 · 1/1309 · 1/2496. Reel weights are OUR approximation (PG does not publish them).</pre>
  <h3>Last round</h3><pre id="lastr">-</pre>`;
  const sync = () => { const c = WB.cfg.multiplier; $('mbs').value = c.base.start; $('mbt').value = c.base.step; $('mfs').value = c.fs.start; $('mft').value = c.fs.step; $('wgc').value = WB.cfg.goldChance; $('dtests').textContent = WB.variants[S.variant].tests; };
  sync();
  $('dbgbtn').onclick = () => { d.style.display = d.style.display === 'block' ? 'none' : 'block'; sync(); }; $('dx').onclick = () => d.style.display = 'none';
  $('dseedb').onclick = () => { WB.reseed(+$('dseed').value || 1); WB.hud(); };
  const place = (grid, n, reels) => { const cfg = WB.cfg; for (const r of reels) { grid[r][Math.floor(Math.random() * 4)] = { sym: cfg.scatter, gold: false }; } return grid; };
  const noScat = grid => grid.map(col => col.map(c => c.sym === WB.cfg.scatter ? { sym: 'K', gold: false } : c));
  $('f1').onclick = () => { S.force = { grid: () => place(noScat(WB.newGrid(WB.cfg, WB.rng, 'base')), 3, [0, 2, 4]) }; WB.showBanner('FREE SPINS FORCED', 500); };
  $('f3').onclick = () => { S.force = { grid: () => place(noScat(WB.newGrid(WB.cfg, WB.rng, 'base')), 2, [0, 1]) }; WB.showBanner('NEAR-MISS FORCED', 500); };
  const quick = f => { if (S.busy) { WB.showBanner('WAIT FOR THE CURRENT SPIN', 800); return; } d.style.display = 'none'; S.force = f; WB.spin(); };
  const findRound = (lo, hi) => () => { for (let i = 1; i < 3e6; i++) { const rg = WB.makeRng((Math.random() * 4e9) >>> 0), cfg = WB.cfg, a = WB.playRound(cfg, rg, {}); if (!a.triggered && a.totalX >= lo && a.totalX < hi) return a; } return WB.playRound(WB.cfg, WB.rng, {}); };
  $('q1').onclick = () => quick({ round: findRound(20, 35) });
  $('q2').onclick = () => quick({ round: findRound(35, 50) });
  $('q5').onclick = () => quick({ round: findRound(50, 400) });
  $('q3').onclick = () => quick({ grid: () => place(noScat(WB.newGrid(WB.cfg, WB.rng, 'base')), 3, [0, 2, 4]) });
  $('q6').onclick = () => quick({ grid: () => { const g2 = noScat(WB.newGrid(WB.cfg, WB.rng, 'base')); for (let r = 0; r < 3; r++) { g2[r][1] = { sym: 'P1', gold: r > 0 }; } return g2; } });
  $('q7').onclick = () => { if (S.busy) { WB.showBanner('WAIT FOR THE CURRENT SPIN', 800); return; } const ws = WB.cfg.wildSpread, old = ws.chance; ws.chance = 1;
    quick({ grid: () => { const g2 = noScat(WB.newGrid(WB.cfg, WB.rng, 'base')); for (let r = 0; r < 3; r++) { g2[r][1] = { sym: 'P1', gold: r > 0 }; } return g2; } });
    const iv = setInterval(() => { if (!S.busy) { ws.chance = old; clearInterval(iv); } }, 300); };
  $('q8').onclick = () => { d.style.display = 'none'; WB.showWinner(); };
  $('q4').onclick = () => quick({ grid: () => place(noScat(WB.newGrid(WB.cfg, WB.rng, 'base')), 3, [0, 2, 4]), retrig: () => place(noScat(WB.newGrid(WB.cfg, WB.rng, 'fs')), 3, [1, 2, 3]) });
  $('mapply').onclick = () => { const m = WB.cfg.multiplier; m.base.start = +$('mbs').value; m.base.step = +$('mbt').value; m.fs.start = +$('mfs').value; m.fs.step = +$('mft').value; };
  $('wapply').onclick = () => { const k = +$('wsc').value || 1; for (const m of ['base', 'fs']) for (const w of WB.cfg.weights[m]) w[9] *= k; WB.cfg.goldChance = +$('wgc').value; $('wsc').value = 1; };
  $('runsim').onclick = () => { $('simout').textContent = 'running…'; setTimeout(() => { const t = performance.now(); const n = +$('nsim').value || 100000, r = WB.simulate(WB.cfg, n, +$('ssim').value || 1);
    $('simout').textContent = `variant ${S.variant} · ${n} spins · seed ${$('ssim').value} · ${((performance.now() - t) / 1000).toFixed(1)}s\nRTP ${pct(r.rtp)} (base ${pct(r.rtpBase)} / FS ${pct(r.rtpFS)})  [PG 96.73 / 68.64 / 28.09]\nHit rate ${pct(r.hitRate)}  [PG 28.74]\nFS trigger ${pct(r.fsRate)} (1 in ${r.fsOneIn ? r.fsOneIn.toFixed(0) : '-'})  [PG 0.40] · avg FS spins ${r.avgFsSpins.toFixed(1)}\nBig 1/${r.bigOneIn ? r.bigOneIn.toFixed(0) : '-'} · Mega 1/${r.megaOneIn ? r.megaOneIn.toFixed(0) : '-'} · SuperMega 1/${r.superMegaOneIn ? r.superMegaOneIn.toFixed(0) : '-'}  [PG 295 / 1309 / 2496]\nMax win seen x${r.maxWinX.toFixed(1)} · stdev ${r.stdev.toFixed(2)}`; }, 30); };
  setInterval(() => { const r = S.lastRound; if (r && d.style.display === 'block') $('lastr').textContent = `spin #${S.spinNo} total x${r.totalX.toFixed(2)} (base x${r.baseX.toFixed(2)}, FS x${r.fsX.toFixed(2)})\ncascades ${r.main.steps.length}, FS spins ${r.free.length}, scatters ${r.main.scatters}`; }, 500);
})(window);
