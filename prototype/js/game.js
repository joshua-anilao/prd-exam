// UI / animation layer (stage 512x906). Reads WB.cfg + WB.skin. Contains NO rules.
(function (g) {
  const WB = g.WB, $ = id => document.getElementById(id);
  const W = 512, H = 906, CELL = 94, GX = 21, GY = 236, R = 5, ROWS = 4;
  const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
  WB.lite = window.WBLITE || 0; let dpr = Math.min(window.devicePixelRatio || 1, (WB.lite || /[?&]dpr15=1/.test(location.search) || (function(k){try{return !!localStorage[k]}catch(e){return false}})('wb_dpr15')) ? 1.5 : 2); /* Debug test: 1.5x sharpness = 44 % fewer pixels to draw */ cv.width = W * dpr; cv.height = H * dpr;
  function fit() { const s = Math.min(innerWidth / W, innerHeight / H); WB.stageScale = s; stage.style.transform = `translate(-50%,-50%) scale(${s})`; }
  addEventListener('resize', fit); fit();
  const S = WB.state = { turbo: false, auto: 0, busy: false, balance: 1000, seed: (Date.now() % 100000) | 0, spinNo: 0, variant: 'A', force: null,
    runWin: 0, lastRound: null, stopReq: false, history: [], size: 0.05, level: 5, fsLeft: 0, inFS: false, lineText: '',
    plate: { vals: ['∞', 'x1', 'x2'], old: ['∞', 'x1', 'x2'], p: 1, glow: 0, fs: false, pos: 0 }, idx: 0 };
  const sleep = ms => new Promise(r => setTimeout(r, S.turbo ? ms * 0.55 : ms));
  const ease = { out: t => 1 - Math.pow(1 - t, 3), back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
  const tweens = [];
  function tween(obj, props, dur, fn) { return new Promise(res => { const from = {}; for (const k in props) from[k] = obj[k]; tweens.push({ obj, from, props, t0: performance.now(), dur: S.turbo ? dur * .5 : dur, fn: fn || ease.out, res }); }); }
  WB.tween = tween;
  // bet sizes observed in the reference video (PHP build): 0.05 / 0.50 / 5.00 / 25.00 x level 1-10 x base 20
  WB.betSizes = [0.015, 0.025, 0.05, 0.5, 5, 25]; WB.minSizeMulti = 0.05; /* sizes below 0.05 exist only for the two smallest bets: 0.30 and 0.50 (level 1) */ WB.betLevels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; WB.baseBet = WB.config.bet.base;
  WB.validCombo = (s, l) => s >= WB.minSizeMulti || l === 1; WB.fmtSize = v => v < 0.05 ? '\u20b1' + v.toFixed(3) : '\u20b1' + v.toLocaleString('en-US', { minimumFractionDigits: 2 });
  const r2 = x => Math.round(x * 100 + 1e-9) / 100; // money is paid in whole centavos (half-up)
  const bet = () => +(S.size * S.level * WB.baseBet).toFixed(2); WB.bet = bet;
  const cur = '₱'; const fmt = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); WB.fmt = fmt;
  WB.setVariant = v => { S.variant = v; WB.cfg = WB.applyVariant(v); WB.rng = WB.makeRng(S.seed); S.spinNo = 0; resetPlate(); };
  WB.reseed = seed => { S.seed = seed >>> 0; WB.rng = WB.makeRng(S.seed); S.spinNo = 0; };
  // multiplier label for step index (ladder or linear)
  function multAt(mode, i) { const m = WB.cfg.multiplier[mode]; if (m.ladder) return m.ladder[Math.min(i, m.ladder.length - 1)]; let v = m.start + m.step * i; return m.cap ? Math.min(v, m.cap) : v; }
  const lbl = v => 'x' + v;
  function plateVals(i) { const mode = S.inFS ? 'fs' : 'base'; return [i === 0 ? '∞' : lbl(multAt(mode, i - 1)), lbl(multAt(mode, i)), lbl(multAt(mode, i + 1))]; }
  S.plate.lab = k => k < -3 ? '' : k === -3 ? 'x98' : k === -2 ? 'x99' : k === -1 ? 'x∞' : lbl(multAt(S.inFS ? 'fs' : 'base', k));
  function resetPlate() { S.idx = 0; if (S.plate.pos > .01) { WB.host && S.plate.pos >= 2 && WB.host.lose(); WB.host && WB.host.spinBack(); S.plate.spinT = 0; setTimeout(() => { tween(S.plate, { pos: 0 }, 700, u => 1 - Math.pow(1 - u, 2.2)); tween(S.plate, { spinT: 1 }, 700, u => 1 - Math.pow(1 - u, 2.2)).then(() => { S.plate.spinT = 0; }); WB.sfx.whoosh && WB.sfx.whoosh(); }, S.turbo ? 50 : 100); } else S.plate.pos = 0; const v = plateVals(0); S.plate.vals = v; S.plate.old = v; S.plate.p = 1; S.plate.fs = S.inFS; }
  const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  async function plateAdvance() { S.plate.old = S.plate.vals.slice(); S.idx++; S.plate.vals = plateVals(S.idx); WB.host && (WB.host.spinWheel(), S.idx >= 2 && WB.host.talk('mult', .5)); if (WB.host) { if (WB.host.videoOn() && WB.host.v.cur === 'spin') await new Promise(r => setTimeout(r, S.turbo ? 190 : 290)); else await sleep(150); } S.plate.p = 0; S.plate.glow = 1; WB.sfx.tick(); await Promise.all([tween(S.plate, { p: 1 }, 200, ease.out), tween(S.plate, { pos: S.idx }, 260, easeIO)]); tween(S.plate, { glow: 0 }, 260); }

  WB.setVariant('A');
  let board = [], reelsSpin = [], particles = [], floaters = [], cbanner = null, anticip = [], antT = [], shake = 0, dimOthers = 0, dimShown = 0, selCell = null;
  const sprite = (sym, gold, r, y) => ({ sym, gold, x: GX + r * CELL, y: GY + y * CELL, a: 1, s: 1, hl: 0 });
  WB.setBoard = grid => { board = grid.map((col, r) => col.map((c, y) => sprite(c.sym, c.gold, r, y))); };
  WB.setBoard([['A','S','P3','J'], ['Q','P1','P4','T'], ['K','W','W','A'], ['Q','P1','P4','T'], ['A','S','P3','J']].map(col => col.map(sym => ({ sym, gold: false })))); // opening layout copied from the reference screen: letters on the sides, scatters on reels 1 and 5, tall wild on reel 3

  function bg(ctx, t) {
    const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, S.inFS ? '#2a1c06' : '#120a2a'); gr.addColorStop(.5, S.inFS ? '#3a2608' : '#1b1244'); gr.addColorStop(1, S.inFS ? '#241604' : '#150c34'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = .12; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 14; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-20, 40 + i * 70); ctx.quadraticCurveTo(250, 140 + i * 40 + Math.sin(t / 900 + i) * 8, 540, 20 + i * 90); ctx.stroke(); } ctx.globalAlpha = 1;
  }
  function drawFlames(t) { // free-spins plate decor: candle flames on both sides
    for (let k = 0; k < 14; k++) { const side = k < 7 ? 0 : 1, i = k % 7, x = side ? 452 + (i % 2) * 18 : 60 - (i % 2) * 18, y = 205 - i * 22, h = 22 + 10 * Math.sin(t / 110 + k * 1.7);
      ctx.fillStyle = `hsl(${30 + 12 * Math.sin(t / 140 + k)},100%,${55 + 8 * Math.sin(t / 90 + k)}%)`; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x, y - h * 1.3, x + 6, y); ctx.quadraticCurveTo(x, y + 6, x - 6, y); ctx.fill(); ctx.fillStyle = '#e8dcb8'; ctx.fillRect(x - 4, y + 2, 8, 12); }
    ctx.globalAlpha = .18 + .06 * Math.sin(t / 200); ctx.fillStyle = '#ff9a2a'; ctx.fillRect(0, 0, W, 215); ctx.globalAlpha = 1;
  }
  let _fn = 0, _fl = 0, _fa = 0, _fbad = 0, _ld = 0, _dc = 0, _dps = 0; setInterval(() => { _dps = _dc; _dc = 0; }, 1000); const NOFREEZE = /[?&]nofreeze=1/.test(location.search) || (function(k){try{return !!localStorage[k]}catch(e){return false}})('wb_nofreeze');
  // static layer: background, reel floor, reel interior and the reel frame art never move, so they are painted once into a cached canvas
  // (repainted only when free spins switch the floor) and copied in with one draw per frame instead of 5 large draws
  const stc = document.createElement('canvas'); stc.width = cv.width; stc.height = cv.height; const stx = stc.getContext('2d'); let stKey = '';
  stc.id = 'cvs'; stc.style.cssText = 'position:absolute;left:0;top:0;width:512px;height:906px;pointer-events:none'; cv.before(stc); // shown as its own layer under the game canvas: no full-screen copy every frame
  function staticLayer() { const k = (S.inFS ? 1 : 0) + '|' + (WB.art && WB.art.staticKey ? WB.art.staticKey() : '-');
    if (k !== stKey) { stKey = k; stx.setTransform(dpr, 0, 0, dpr, 0, 0); stx.clearRect(0, 0, W, H); bg(stx, 0); if (WB.art && WB.art.reelStatic) WB.art.reelStatic(stx, GY, H, ROWS, CELL, GX, R); }
  }
  // memory-pressure guard (iPhone): if the cached static layer has been blanked, every cache is rebuilt on the next frame
  WB.purgeCaches = () => { WB._purges = (WB._purges | 0) + 1; stKey = ''; for (const k in glowC) delete glowC[k]; WB.host && WB.host.purge && WB.host.purge(); WB.art && WB.art.purge && WB.art.purge(); };
  // auto quality for slower phones (Josh, Dec 10: Infinix Flip lag). Never a frame-rate cap (that is what made the old auto-lite feel worse):
  // it lowers the drawing resolution, then turns off the LED shimmer, step by step, while the measured frame rate stays under 45 fps.
  WB.q = 0; WB.setDpr = d => { if (d === dpr) return; dpr = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); stc.width = cv.width; stc.height = cv.height; WB.purgeCaches(); };
  { const AQ = !/[?&]autoq=0/.test(location.search), STEPS = [() => WB.setDpr(Math.min(dpr, 1.5)), () => { if (WB.art) WB.art.shimmer = false; }, () => WB.setDpr(1)];
    let smp = [], t0 = 0; WB._aqFrame = (dt, now) => { if (!AQ || WB.q >= STEPS.length || WB.fullCover || WB.fxBusy || document.hidden) { t0 = 0; return; }
      const sp = document.getElementById('splash'); if (sp && sp.style.display !== 'none') { t0 = 0; return; } if (!t0) { t0 = now + 2500; smp = []; return; } if (now < t0) return;
      if (dt > 0 && dt < 1000) smp.push(dt); if (smp.length < 120 && (smp.length < 20 || now < t0 + 6000)) return;
      const a = smp.slice().sort((x, y) => x - y), med = a[a.length >> 1], capped = med > 31 && med < 36 && a.filter(x => Math.abs(x - 33.3) < 3).length > a.length * .85; // a steady 30 fps = the phone's own cap (iPhone Low Power Mode), not slowness
      smp = []; t0 = now + 1500; if (med > 1000 / 45 && !capped) { STEPS[WB.q++](); WB._aqLog = (WB._aqLog || '') + ' ' + Math.round(1000 / med); } }; }
  ['pointerdown', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, () => { WB._lastInput = performance.now(); }, { capture: true, passive: true }));
  stc.addEventListener('contextlost', () => { stKey = ''; }); stc.addEventListener('contextrestored', () => WB.purgeCaches());
  // ?diag=1: small read-out for phone testing (fps, WebGL keys, cache rebuilds, videos) so a screenshot shows what failed
  if (/[?&]diag=1/.test(location.search) || (function(k){try{return !!localStorage[k]}catch(e){return false}})('wb_diag')) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:2px;top:2px;z-index:99999;font:10px/1.25 monospace;color:#0f0;background:rgba(0,0,0,.65);padding:3px 5px;pointer-events:none;white-space:pre;max-width:96vw'; document.body.appendChild(d);
    const gk = k => k === undefined ? '-' : !k ? 'none' : k.bad ? 'BAD' : k.lost ? 'LOST' : k.ok ? 'ok' : 'chk';
    setInterval(() => { const V = WB.host && WB.host.v || {}, vs = (window.WBV && WBV.all || []).map(v => (v.paused ? 'p' : 'P') + v.readyState + (v.error ? 'E' : '')).join(' ');
      d.textContent = `fps ${(1000 / (_fa || 16)).toFixed(0)} drawn ${_dps}  js ${(WB._jsMs || 0).toFixed(1)}ms (host ${(WB._hostMs || 0).toFixed(1)})  lite ${WB.lite | 0}  q ${WB.q | 0} x${dpr}${WB._aqLog ? ' (' + WB._aqLog.trim() + ')' : ''}  wheelRetry ${(WB.host && WB.host._wcMiss) | 0}  busy ${WB.fxBusy | 0}  cover ${WB.fullCover ? 1 : 0}\nhost ${V.gpu ? 'gpu' : 'cpu'} ${gk(V.gk)} re${V.gkRe | 0} err${V.err ? 1 : 0}  win ${gk(WB._wfxGK && WB._wfxGK())}  purges ${WB._purges | 0}\nvid ${vs}`; }, 500); }
  setInterval(() => { if (!stKey || document.hidden) return; try { const a = stx.getImageData(4, 4, 1, 1).data[3], b = stx.getImageData(stc.width >> 1, stc.height - 6, 1, 1).data[3]; if (a === 0 || b === 0) WB.purgeCaches(); } catch (e) { WB.purgeCaches(); } if (WB.barFrameCheck && !document.hidden) { const bn = $('banner'), c = $('bfc'); if (bn && c && bn.classList.contains('bfok') && (!WB.barFrameCheck() || Math.abs(c.width / Math.min(3, window.devicePixelRatio || 1) - bn.offsetWidth) > 2)) WB.barFrameRedraw(); } }, 2000); // message bar frame: redraw if iOS blanked it or the bar changed size
  // win glow behind a highlighted symbol: the same 26px shadow, rendered once per symbol instead of a live shadowBlur every frame (slow on phones)
  const glowC = {}; function glowSprite(sym, gold) { const k = sym + '|' + (gold ? 1 : 0); if (glowC[k]) return glowC[k]; const c = document.createElement('canvas'), S = 2; c.width = c.height = (CELL + 60) * S; const g = c.getContext('2d'); g.scale(S, S); g.shadowColor = 'rgba(255,220,100,.95)'; g.shadowBlur = 26 * S / dpr; WB.skin.drawSymbol(g, sym, 30, 30, CELL, gold, 0); return (glowC[k] = c); } WB._glowSprite = glowSprite;
  function frame(t) {
    const now = performance.now();
    // lite mode: draw every other frame (30 fps); auto-switch on when the measured frame time stays high (slow device)
    { const dt = _fl ? now - _fl : 16; _fl = now; _fa += (Math.min(dt, 100) - _fa) * .05; /* no automatic switch to lite mid-game any more: on iPhone it tripped on the first-tap video load and then halved an already slow frame rate (Josh's iPhone 12 read lite 1, 33 fps). Lite stays for very weak devices (startup check) and ?lite=1 */
      WB._aqFrame && WB._aqFrame(dt, now);
      // idle at 30 fps, full rate the moment anything moves (perf analysis, Dec 10): while the board just sits there only slow loops run (lights, bulbs, shimmer),
      // so every other frame is skipped; spins, cascades, wins, tweens, particles, host reactions and the 1.5 s after any tap all draw at full rate
      const busyNow = S.busy || S.auto > 0 || tweens.length || particles.length || floaters.length || flyers.length || shake > 0 || cbanner || dimShown > 0 || dimOthers || now < (S.blinkUntil || 0) + 400 || now - (WB._lastInput || 0) < 1500 || (WB.host && WB.host.m && WB.host.m !== 'idle') || reelsSpin.some(r => r && r.on) || anticip.some(Boolean);
      if ((WB.lite || WB.fxBusy || !busyNow) && now - _ld < 30) { requestAnimationFrame(frame); return; } _ld = now; _dc++; } // lite / under a win overlay: at most ~33 drawn frames a second, by time (never skip when the browser itself already runs slow) // fxBusy: a Big/Mega/Super overlay dims the game, so it is drawn at 30 fps underneath (the host clip is 24 fps, so she still moves the same)
    const _js0 = performance.now();
    if (WB.fullCover) { requestAnimationFrame(frame); return; } // a full screen clip covers the game: skip drawing it
    if (WB.fxBusy && !NOFREEZE) { WB.host && WB.host.tickLayer && WB.host.tickLayer(t); requestAnimationFrame(frame); return; } // Big/Mega/Super overlay: the dimmed game stays as its last frame (no redraw); only the host keeps animating on her own layer
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i], p = Math.min(1, (now - tw.t0) / tw.dur), e = tw.fn(p); for (const k in tw.props) tw.obj[k] = tw.from[k] + (tw.props[k] - tw.from[k]) * e; if (p >= 1) { tweens.splice(i, 1); tw.res(); } }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let sx = 0, sy = 0; if (shake > 0) { sx = (Math.random() - .5) * shake; sy = (Math.random() - .5) * shake; shake *= .9; if (shake < .3) shake = 0; } ctx.translate(sx, sy); { const tr = sx || sy ? `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)` : ''; for (const L of [WB.host && WB.host.layer, stc]) if (L && L._tr !== tr) { L._tr = tr; L.style.transform = tr; } } // host layer and background layer shake with the game
    ctx.clearRect(-20, -20, W + 40, H + 40); staticLayer();
    S.plate.fs = S.inFS; WB.skin.plate.draw(ctx, S.plate, t);
    // reel area
    const artBg = WB.art && WB.art.reelBg(ctx, GY, H, ROWS, CELL, t, GX, R);
    if (!artBg) { ctx.fillStyle = '#3a0c1c'; ctx.fillRect(0, GY - 6, W, CELL * ROWS + 12);
    for (let r = 0; r < R; r++) { ctx.fillStyle = r % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.12)'; ctx.fillRect(GX + r * CELL, GY, CELL, CELL * ROWS); } }
    dimShown += (dimOthers - dimShown) * .16; if (dimShown < .01 && !dimOthers) dimShown = 0;
    if (dimShown > 0) { ctx.fillStyle = `rgba(0,0,0,${.6 * dimShown})`; ctx.fillRect(GX, GY, CELL * R, CELL * ROWS); } // dim only the reels, not past the frame
    if (selCell) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, GY - 6, W, CELL * ROWS + 12); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(GX + selCell.r * CELL, GY + selCell.y * CELL, CELL, CELL); }
    if (S.inFS) { const fx = GX + CELL * WB.cfg.freeSpins.fsGoldReel, fg = ctx.createLinearGradient(0, GY + CELL * ROWS, 0, GY); fg.addColorStop(0, `rgba(255,120,20,${.55 + .15 * Math.sin(t / 90)})`); fg.addColorStop(1, 'rgba(255,220,80,.12)'); ctx.fillStyle = fg; ctx.fillRect(fx, GY, CELL, CELL * ROWS);
      if (Math.random() < .7) particles.push({ x: fx + Math.random() * CELL, y: GY + CELL * ROWS - 6, vx: (Math.random() - .5) * 1.4, vy: -2 - Math.random() * 3.5, g: -.02, c: Math.random() < .5 ? '#ffb030' : '#ffe27a', life: 26 + Math.random() * 16 }); }
    ctx.save(); ctx.beginPath(); ctx.rect(GX, GY, CELL * R, CELL * ROWS); ctx.clip();
    for (let r = 0; r < R; r++) {
      if (reelsSpin[r] && reelsSpin[r].on) { const rs = reelsSpin[r]; rs.off = (rs.off + (S.turbo ? 64 : 28)) % CELL;
        for (let i = -1; i <= ROWS; i++) WB.skin.drawSymbol(ctx, rs.strip[(i + 1 + rs.idx) % rs.strip.length], GX + r * CELL, GY + i * CELL + rs.off, CELL, false, t);
        ctx.fillStyle = 'rgba(20,6,30,.28)'; ctx.fillRect(GX + r * CELL, GY, CELL, CELL * ROWS); if (Math.random() < .4) rs.idx = (rs.idx + 1) % rs.strip.length;
      } else for (const sp of board[r]) {
        if (sp.a <= .01) continue; const dim = (!sp.hl && dimShown > 0) ? 1 - .72 * dimShown : 1, sdim = (selCell && !(selCell.r === r && Math.round((sp.y - GY) / CELL) === selCell.y)) ? .35 : 1; ctx.globalAlpha = sp.a * dim * sdim;
        const cx = sp.x + CELL / 2, cy = sp.y + CELL / 2; ctx.save(); ctx.translate(cx + (sp.shk ? Math.sin(t / 22) * sp.shk : 0), cy); ctx.rotate(sp.shk ? Math.sin(t / 31) * .035 * sp.shk : 0); ctx.scale(sp.s, sp.s); ctx.translate(-cx, -cy);
        if (sp.hl > 0) { ctx.fillStyle = `rgba(255,210,70,${.35 + .2 * Math.sin(t / 70)})`; ctx.fillRect(sp.x + 2, sp.y + 2, CELL - 4, CELL - 4); ctx.drawImage(glowSprite(sp.sym, sp.gold), sp.x - 30, sp.y - 30, CELL + 60, CELL + 60); }
        WB.skin.drawSymbol(ctx, sp.sym, sp.x, sp.y, CELL, sp.gold, t);
        if (sp.hl > 0) { ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 3; ctx.strokeRect(sp.x + 5, sp.y + 5, CELL - 10, CELL - 10); }
        ctx.restore(); ctx.globalAlpha = 1;
      }
      if (anticip[r]) { // scatter anticipation: a charging gold/yellow glow that builds up while the reel is still spinning
        const T0 = antT[r] || (antT[r] = t), k = Math.min(1, (t - T0) / 1400), pl = .5 + .5 * Math.sin(t / (150 - 90 * k)), x0 = GX + r * CELL, h = CELL * ROWS, a = (.35 + .65 * k) * (.7 + .3 * pl);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gg = ctx.createLinearGradient(0, GY, 0, GY + h); gg.addColorStop(0, `rgba(255,190,40,${.10 * a})`); gg.addColorStop(.5, `rgba(255,225,90,${.30 * a})`); gg.addColorStop(1, `rgba(255,170,30,${.10 * a})`);
        ctx.fillStyle = gg; ctx.fillRect(x0, GY, CELL, h);
        const sw = ((t / 700) % 1) * (h + 120) - 60; const sg = ctx.createLinearGradient(0, GY + sw - 60, 0, GY + sw + 60); sg.addColorStop(0, 'rgba(255,240,150,0)'); sg.addColorStop(.5, `rgba(255,240,150,${.35 * a})`); sg.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = sg; ctx.fillRect(x0, GY, CELL, h); // light sweeping up the reel
        ctx.restore(); ctx.save(); ctx.lineJoin = 'round';
        ctx.shadowColor = 'rgba(255,200,40,1)'; ctx.shadowBlur = 18 + 22 * k * (.6 + .4 * pl); ctx.strokeStyle = `rgba(255,214,80,${.55 + .45 * a})`; ctx.lineWidth = 4 + 2 * k; ctx.strokeRect(x0 + 3, GY + 3, CELL - 6, h - 6);
        ctx.shadowBlur = 0; ctx.strokeStyle = `rgba(255,248,200,${.5 * a})`; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + 7, GY + 7, CELL - 14, h - 14); ctx.restore();
        if (Math.random() < .25 + .6 * k) particles.push({ x: x0 + 8 + Math.random() * (CELL - 16), y: GY + h - 4, vx: (Math.random() - .5) * .8, vy: -2.5 - Math.random() * 3.5 * (.5 + k), g: -.02, c: Math.random() < .5 ? '#ffd24a' : '#fff3a0', life: 24 + Math.random() * 16 });
      } else antT[r] = 0;
    }
    ctx.restore();
    if (!artBg) { ctx.fillStyle = '#4a210d'; ctx.fillRect(0, GY + CELL * ROWS, W, 22); ctx.fillStyle = '#d9a441'; ctx.fillRect(0, GY + CELL * ROWS, W, 3); }
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += (p.g === undefined ? .35 : p.g); if (--p.life <= 0) { particles.splice(i, 1); continue; } ctx.globalAlpha = Math.max(0, p.life / 40); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 5, 5); ctx.globalAlpha = 1; }
    for (const f of flyers) { const cx = f.x + CELL / 2, cy = f.y + CELL / 2; ctx.save(); ctx.translate(cx, cy); ctx.rotate(f.rot || 0); ctx.scale(f.s, f.s); ctx.translate(-cx, -cy); ctx.shadowColor = 'rgba(255,200,60,.95)'; ctx.shadowBlur = 30; WB.skin.drawSymbol(ctx, 'W', f.x, f.y, CELL, false, t); ctx.restore(); }
    for (let i = floaters.length - 1; i >= 0; i--) { const f = floaters[i]; f.y -= .6; if (--f.life <= 0) { floaters.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, f.life / 20); ctx.fillStyle = '#ffc83d'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center'; ctx.strokeText(f.text, f.x, f.y); ctx.fillText(f.text, f.x, f.y); ctx.globalAlpha = 1; }
    if (cbanner) { ctx.globalAlpha = cbanner.a; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 400, W, 90); ctx.fillStyle = '#ffc83d'; ctx.font = 'bold 38px system-ui'; ctx.textAlign = 'center'; ctx.fillText(cbanner.text, W / 2, 455); ctx.globalAlpha = 1; }
    WB._jsMs = (WB._jsMs || 0) * .95 + (performance.now() - _js0) * .05; // diag: script time of one drawn frame
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const flyers = [];
  // very light confetti from the existing win-fx sprites: a few pieces drift down over the reels
  const CF = ['conf_green', 'conf_red', 'conf_ribbon', 'conf_star'];
  WB.confetti = (n, x0, y0, amb) => { const st = $('stage'); if (!st) return; for (let i = 0; i < n; i++) { const im = new Image(); im.src = 'assets/win/fx/' + CF[(Math.random() * CF.length) | 0] + '.webp'; const sc = (amb ? .3 : .45) + Math.random() * .2, x = (x0 === undefined ? 40 + Math.random() * 430 : x0 + (Math.random() - .5) * 120), y = (y0 === undefined ? (amb ? 0 : 215) : y0) + Math.random() * 30;
      im.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${im.width || 50}px;pointer-events:none;z-index:8;transform-origin:50% 50%`; im.draggable = false; st.appendChild(im);
      const dur = amb ? 3200 + Math.random() * 1500 : (S.turbo ? 700 : 1300) + Math.random() * 500, dx = (Math.random() - .5) * 90, dy = amb ? 520 + Math.random() * 160 : 190 + Math.random() * 140, r = (Math.random() - .5) * 700;
      im.animate([{ transform: `translate(0,0) scale(${sc}) rotate(0deg)`, opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${dx}px,${dy}px) scale(${sc}) rotate(${r}deg)`, opacity: 0 }], { duration: dur, easing: 'ease-in', fill: 'forwards' }).finished.then(() => im.remove(), () => im.remove()); } };
  // golden ripple that gets sucked into the gold spin (bet) button when a bet is taken: three rings shrink from wide to the coin
  WB.betSuck = () => { if (WB.lite) return; const bb = [$('spin'), $('autostop')].find(e => e && e.offsetWidth > 0), host = bb && (bb.offsetParent || bb.parentNode); if (!bb || !host) return; const cx = bb.offsetLeft + bb.offsetWidth / 2, cy = bb.offsetTop + bb.offsetHeight / 2;
    for (let i = 0; i < 3; i++) { const r = document.createElement('div'); r.style.cssText = `position:absolute;left:${cx - 75}px;top:${cy - 75}px;width:150px;height:150px;border-radius:50%;box-sizing:border-box;border:3px solid #ffd45a;box-shadow:0 0 12px 2px rgba(255,200,60,.9),inset 0 0 10px rgba(255,220,120,.7);pointer-events:none;z-index:8;opacity:0`;
      host.appendChild(r); r.animate([{ transform: 'scale(1.7)', opacity: 0 }, { opacity: .95, offset: .35 }, { transform: 'scale(.5)', opacity: 0 }], { duration: S.turbo ? 360 : 640, delay: i * (S.turbo ? 70 : 130), easing: 'ease-in', fill: 'both' }).finished.then(() => r.remove(), () => r.remove()); }
    bb.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.8) drop-shadow(0 0 8px #ffd45a)', offset: .7 }, { filter: 'brightness(1)' }], { duration: S.turbo ? 420 : 760 }); };
  // impact when the multiplier card lands on the win amount: a gold shockwave ring plus a white flash ring
  WB.impact = (x, y) => { const st = $('stage'); if (!st) return; [['#ffd45a', 0, 520, 2.6], ['#ffffff', 60, 420, 1.8]].forEach(([c, dl, du, to]) => { const r = document.createElement('div'); r.style.cssText = `position:absolute;left:${x - 50}px;top:${y - 50}px;width:100px;height:100px;border-radius:50%;box-sizing:border-box;border:4px solid ${c};box-shadow:0 0 16px 3px ${c};pointer-events:none;z-index:9;opacity:0`; st.appendChild(r);
    r.animate([{ transform: 'scale(.3)', opacity: .95 }, { transform: `scale(${to})`, opacity: 0 }], { duration: S.turbo ? du * .5 : du, delay: dl, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }).finished.then(() => r.remove(), () => r.remove()); }); };
  // ambient: a small piece drifts down every second or two, over the whole stage
  /* ambient falling confetti removed (Josh, Dec 10) */
  const burst = (x, y, c, n) => { for (let i = 0; i < n; i++) particles.push({ x, y, vx: (Math.random() - .5) * 9, vy: -Math.random() * 7, c, life: 20 + Math.random() * 25 }); };
  WB.showBanner = (text, ms) => { cbanner = { text, a: 0 }; return tween(cbanner, { a: 1 }, 200).then(() => sleep(ms)).then(() => tween(cbanner, { a: 0 }, 200)).then(() => { cbanner = null; }); };
  const toast = (txt, ms) => { const t = $('toast'); t.textContent = txt; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms || 1400); }; WB.toast = toast;
  // gradual white flash used to cut into the scatter / free-spins screen: fade in to full white, then out over the new screen
  { let wf; const mk = () => { if (!wf) { wf = document.createElement('div'); wf.style.cssText = 'position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff3b0,#ffc83d 78%);opacity:0;pointer-events:none;z-index:45'; ($('stage') || document.body).appendChild(wf); } return wf; };
    WB.whiteFlashIn = ms => new Promise(r => { const e = mk(); e.style.transition = `opacity ${ms}ms ease-in`; void e.offsetWidth; e.style.opacity = 1; setTimeout(r, ms); });
    WB.whiteFlashOut = ms => new Promise(r => { const e = mk(); e.style.transition = `opacity ${ms}ms ease-out`; e.style.opacity = 0; setTimeout(r, ms); }); }
  function modal(html, btn) { return new Promise(res => { const m = $('modal'); m.innerHTML = html + (btn ? `<button class="gbtn pink" id="mbtn" style="margin-top:6px">${btn}</button>` : ''); m.style.display = 'flex'; if (btn) $('mbtn').onclick = () => { m.style.display = 'none'; res(); }; else res(m); }); }

  /* Message bar frame (Josh, Dec 10 7:37 PM: on iPhone the bar under the reels opened without its gold frame; the frame was a CSS border-image that
     Safari painted late). Now the frame picture is drawn once into a canvas inside the bar, checked by reading one pixel, and redrawn every 300 ms
     until it is really there; the CSS frame stays as the fallback until then. */
  (function barFrame() {
    const bn = $('banner'); if (!bn) return; const cv = document.createElement('canvas'); cv.id = 'bfc'; bn.insertBefore(cv, bn.firstChild);
    const im = window.WB_loadImg ? WB_loadImg('assets/art/ui/fsbar.webp') : Object.assign(new Image(), { src: 'assets/art/ui/fsbar.webp' });
    let tries = 0;
    const draw = () => {
      if (!(im.complete && im.naturalWidth > 0)) { if (++tries < 60) setTimeout(draw, 300); return; }
      const W = bn.offsetWidth || 512, Hh = bn.offsetHeight || 54, r = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(W * r); cv.height = Math.round(Hh * r); const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, Hh);
      const iw = im.naturalWidth, ih = im.naturalHeight, sT = 14, sL = 20, dT = 15, dL = 20, smw = iw - 2 * sL, smh = ih - 2 * sT, mw = W - 2 * dL, mh = Hh - 2 * dT;
      const n = Math.max(1, Math.round(mw / (smw * dT / sT))), tw = mw / n, n2 = Math.max(1, Math.round(mh / (smh * dL / sL))), th = mh / n2; // CSS "round": whole tiles only
      g.drawImage(im, 0, 0, sL, sT, 0, 0, dL, dT); g.drawImage(im, iw - sL, 0, sL, sT, W - dL, 0, dL, dT); g.drawImage(im, 0, ih - sT, sL, sT, 0, Hh - dT, dL, dT); g.drawImage(im, iw - sL, ih - sT, sL, sT, W - dL, Hh - dT, dL, dT);
      for (let i = 0; i < n; i++) { const x = dL + i * tw; g.drawImage(im, sL, 0, smw, sT, x, 0, tw + .5, dT); g.drawImage(im, sL, ih - sT, smw, sT, x, Hh - dT, tw + .5, dT); for (let j = 0; j < n2; j++) g.drawImage(im, sL, sT, smw, smh, x, dT + j * th, tw + .5, th + .5); }
      for (let j = 0; j < n2; j++) { const y = dT + j * th; g.drawImage(im, 0, sT, sL, smh, 0, y, dL, th + .5); g.drawImage(im, iw - sL, sT, sL, smh, W - dL, y, dL, th + .5); }
      let a = 255; try { a = g.getImageData(Math.round(W / 2 * r), Math.round(7 * r), 1, 1).data[3]; } catch (e) {}
      if (a > 200) { bn.classList.add('bfok'); WB._barTries = tries; } else { bn.classList.remove('bfok'); WB._barTries = ++tries; if (im.decode) im.decode().catch(() => {}); if (tries < 60) setTimeout(draw, 300); }
    };
    if (im.complete && im.naturalWidth > 0) draw(); else im.addEventListener('load', draw);
    WB.barFrameCheck = () => { if (!bn.classList.contains('bfok')) return false; try { return cv.getContext('2d').getImageData(cv.width >> 1, Math.round(7 * cv.height / (bn.offsetHeight || 54)), 1, 1).data[3] > 200; } catch (e) { return true; } };
    WB.barFrameRedraw = () => { tries = 0; draw(); };
  })();
  // ----- top banner (scrolling notification) -----
  const MSGS = ['WIN UP TO 1,024 WAYS!', 'THE MULTIPLIER GROWS WITH EVERY WIN!', 'GOLD FRAMED SYMBOLS TURN WILD!', 'GOLD FRAMES ON REEL 3 IN EVERY FREE SPIN!'];
  let mi = 0, mqToken = 0; const bt = $('btxt'); const wait = ms => new Promise(r => setTimeout(r, ms));
  // Ticker (matches reference video): long text starts left-aligned, holds, scrolls left and out; short text is centred and held; blank gap between messages.
  // Sturdier for iPhone Safari (Dec 10): wait for the banner font before measuring, fade each message's own span (not the shared box),
  // treat text within 24 px of the box width as long (Safari draws this font a little wider), and only move to the next message
  // once one has been shown in full, so a win that interrupts the ticker never skips a message.
  const fontsReady = document.fonts && document.fonts.load ? document.fonts.load('800 19px WBMont').catch(() => {}) : Promise.resolve();
  async function runTicker(tok) {
    await fontsReady; if (tok !== mqToken) return;
    while (tok === mqToken) {
      const msg = MSGS[mi % MSGS.length]; bt.style.transition = ''; bt.style.opacity = 1; bt.innerHTML = ''; const sp = document.createElement('span'); sp.className = 'mqi'; sp.style.opacity = 0; sp.textContent = msg; bt.appendChild(sp);
      await new Promise(r => requestAnimationFrame(r)); if (tok !== mqToken) return;
      const ww = bt.clientWidth, tw = sp.offsetWidth;
      if (tw <= ww - 24) { sp.style.left = '0px'; sp.style.right = '0px'; sp.style.justifyContent = 'center'; sp.style.transition = 'opacity .25s'; void sp.offsetWidth; sp.style.opacity = 1; await wait(3000); if (tok !== mqToken) return; sp.style.opacity = 0; await wait(350); }
      else { sp.style.left = '0px'; sp.style.opacity = 1; await wait(900); if (tok !== mqToken) return; const dist = tw + 4, dur = dist / 75; sp.style.transition = `transform ${dur}s linear`; void sp.offsetWidth; sp.style.transform = `translateX(-${dist}px)`; await wait(dur * 1000 + 100); }
      if (tok !== mqToken) return; mi++;
      await wait(500);
    }
  }
  function marquee() { $('banner').classList.remove('hot'); bt.className = ''; bt.style.opacity = 1; runTicker(++mqToken); }
  function bannerWin(x, total) { S.blinkUntil = performance.now() + 1800; mqToken++; bt.style.opacity = 1; $('banner').classList.add('hot'); if (!$('banner').querySelector('.fl')) { for (const c of ['l', 'r']) { const f = document.createElement('i'); f.className = 'fl ' + c; $('banner').appendChild(f); } } bt.className = 'hotx'; bt.innerHTML = `<span class="bw"><small>${total ? 'TOTAL WIN' : 'WIN'}</small>${WB.numHTML(fmt(x), 25)}</span>`; }
  const resumeTicker = () => { if ($('banner').classList.contains('hot')) marquee(); }; // the ticker only restarts after a win text; otherwise it keeps running untouched
  marquee();

  function hud() {
    $('bal').textContent = cur + fmt(S.balance); { const bt = cur + fmt(bet()), be = $('bet'); if (be.textContent !== bt) { const chg = be.textContent !== ''; be.innerHTML = '<span class="bt"></span>'; const sp = be.firstChild; sp.textContent = bt; if (chg) sp.classList.add('betpop'); } } /* only the number pulses, the pill stays */ $('mwal').textContent = cur + fmt(S.balance); $('bsbal').textContent = cur + fmt(S.balance); $('bsbet').textContent = cur + fmt(bet()); $('buybtn').classList.toggle('off', S.balance < r2(bet() * WB.cfg.featureBuy.costX) || !WB.cfg.featureBuy.enabled);
    document.body.classList.toggle('running', !!(S.busy || S.auto > 0)); $('mid').classList.toggle('win', S.runWin > 0); $('winamt').textContent = fmt(S.runWin);
    $('turbo').classList.toggle('on', S.turbo); document.body.classList.toggle('fs', S.inFS); { const fn = $('fsn'), v = String(S.fsLeft); if (fn._v !== v) { fn._v = v; fn.innerHTML = WB.numHTML(v, 46); } }
    $('panel').classList.toggle('auto', S.auto > 0); { const ac = $('autocnt'), inf = S.auto > 1e8, v = inf ? '\u221e' : String(S.auto); if (ac._v !== v) { ac._v = v; ac.innerHTML = inf ? '<span class="inf">\u221e</span>' : WB.numHTML(v, v.length > 2 ? 40 : 52); } if (!S.busy) document.body.classList.remove('stopping'); }
    for (const id of ['bm', 'bp', 'auto', 'betbtn']) $(id).classList.toggle('dis', S.busy || S.auto > 0);
    $('spin').classList.toggle('go', S.busy); $('spin').classList.toggle('dim', S.busy);
    $('snico').textContent = WB.soundOn ? '♪' : '✕';
  }
  WB.hud = hud;
  // pressed-button shine
  document.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; b.classList.remove('shine'); void b.offsetWidth; b.classList.add('shine'); }, true);

  async function spinReels(rec) {
    if (S.turbo) { // turbo (from video): the whole board slides down as one block, new board drops in from above, all reels together
      WB.sfx.spin(); S.stopReq = false; const H4 = CELL * ROWS, ps = [], olds = [], news = [];
      for (let r = 0; r < R; r++) {
        olds[r] = board[r] || []; news[r] = [];
        for (let y = 0; y < ROWS; y++) { const c = rec.initial[r][y]; const sp = sprite(c.sym, c.gold, r, y); sp.y = GY + (y - ROWS) * CELL; news[r].push(sp); }
        olds[r].forEach(sp => { sp.hl = 0; ps.push(tween(sp, { y: sp.y + H4 }, 700, ease.back)); });
        news[r].forEach((sp, y) => ps.push(tween(sp, { y: GY + y * CELL }, 700, ease.back)));
        board[r] = olds[r].concat(news[r]);
      }
      WB.sfx.stop(0); await Promise.all(ps); for (let r = 0; r < R; r++) board[r] = news[r];
      let sc = 0; for (let r = 0; r < R; r++) sc += rec.initial[r].filter(c => c.sym === WB.cfg.scatter).length; if (sc) { WB.sfx.scatter(); WB.sfx.scatterCount && WB.sfx.scatterCount(Math.min(sc, 3), false); }
      return;
    }
    const syms = WB.cfg.symbols.concat([WB.cfg.scatter]); const strip = Array.from({ length: 24 }, () => syms[Math.floor(Math.random() * syms.length)]);
    for (let r = 0; r < R; r++) reelsSpin[r] = { on: true, off: 0, idx: Math.floor(Math.random() * 20), strip };
    WB.sfx.spin(); S.stopReq = false; const scatPer = rec.initial.map(col => col.filter(c => c.sym === WB.cfg.scatter).length); let have = 0;
    for (let r = 0; r < R; r++) {
      const antic = !S.turbo && !S.inFS && have >= WB.cfg.freeSpins.trigger - 1 && have < WB.cfg.freeSpins.trigger; // no near-miss slowdown in turbo
      if (antic && !S.stopReq) for (let k = r; k < R; k++) anticip[k] = true;
      await new Promise(res => setTimeout(res, S.stopReq ? 40 : (S.turbo ? (r === 0 ? 340 : 0) : (r === 0 ? 700 : 230)) + (antic && !S.stopReq ? (S.turbo ? 200 : 800) : 0)));
      reelsSpin[r].on = false; anticip[r] = false;
      for (let y = 0; y < ROWS; y++) { const c = rec.initial[r][y]; const sp = sprite(c.sym, c.gold, r, y); sp.y -= 26; board[r][y] = sp; tween(sp, { y: GY + y * CELL }, 170, ease.back); }
      WB.sfx.stop(r); have += scatPer[r]; if (scatPer[r]) { burst(GX + r * CELL + 50, GY + CELL, '#7cf7ff', 10); WB.sfx.scatter(); WB.sfx.scatterCount && WB.sfx.scatterCount(have, r < R - 1); }
    }
    for (let k = 0; k < R; k++) anticip[k] = false; WB.sfx.scatterCount && WB.sfx.scatterCount(0); await sleep(180);
  }

  // Step win sequence: money pops at the centre (gold) -> multiplier (if > x1) flies in and the value counts up -> value flies into the banner, which then shows the running total.
  // Durations are written for normal speed; sleep() and D() shorten them in turbo.
  const D = ms => S.turbo ? ms * .45 : ms;
  // safety net: outside a win sequence the win amount and multiplier card must never be on screen
  let inWin = false; setInterval(() => { if (inWin) return; const wp = $('winpop'), ch = $('multchip'); if (wp && wp.style.visibility !== 'hidden' && wp.innerHTML) { wp.getAnimations().forEach(a => a.cancel()); wp.style.opacity = 0; wp.style.visibility = 'hidden'; wp.innerHTML = ''; wp._s = ''; } if (ch && ch.style.display !== 'none' && ch.style.display) { ch.getAnimations().forEach(a => a.cancel()); ch.style.display = 'none'; } }, 1000);
  async function winSequence(baseMoney, finalMoney, mult, accTotal) {
    const el = $('winpop'), chip = $('multchip'), show = x => { const s = cur + fmt(x); if (el._s !== s) { el._s = s; WB.numSet(el, s, Math.min(96, Math.floor(430 / (s.length * .8)))); } }, BOUNCE = 'cubic-bezier(.2,1.5,.35,1)', CX = 256, CY = 429, BY = 678;
    inWin = true; el.style.visibility = 'visible'; show(baseMoney); el.style.opacity = 1;
    burst(CX, CY, '#ffd24a', 16); shake = Math.max(shake, 4); WB.sfx.reveal && WB.sfx.reveal(); WB.sfx.cheer && WB.sfx.cheer();
    el.animate([{ transform: 'translate(-50%,-50%) scale(.15) rotate(-5deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.3) rotate(2deg)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1 }], { duration: D(340), easing: 'ease-out', fill: 'forwards' });
    await sleep(340 + 300);                                       // pop in, then a comfortable hold so the amount can be read
    if (mult > 1) {
      chip.textContent = '\u00d7' + mult; chip.classList.toggle('fsc', !!S.inFS);
      if (WB.host && WB.host.videoOn() && WB.host.play('bonus', S.turbo ? 2.2 : 1.5, true)) {
        // video host: the host clip plays; our multiplier chip rides on the paper in the clip (path measured per frame), then falls onto the amount
        chip.style.display = 'flex'; WB.sfx.whoosh && WB.sfx.whoosh(); S.plate.glow = 1; tween(S.plate, { glow: 0 }, 400);
        let last = [CX, CY - 70], tk = 0, sm = null;
        const pt0 = performance.now(); await new Promise(res => { const tick = () => { const p = WB.host.paper([132, 120]); if (p.done || performance.now() - pt0 > 7000) { /* 7 s cap: a stalled clip can't hold the card on screen */ if (p.x !== undefined) last = [p.x, p.y]; return res(); }
          // low-pass the measured hand path so the card glides with her hand instead of stepping with every video frame
          if (!sm) sm = [p.x, p.y, p.s]; else { sm[0] += (p.x - sm[0]) * .38; sm[1] += (p.y - sm[1]) * .38; sm[2] += (p.s - sm[2]) * .38; } last = [sm[0], sm[1]];
          chip.style.opacity = p.hide ? '0' : '1'; chip.style.transform = `translate(-50%,-50%) translate(${(sm[0] - CX).toFixed(1)}px,${(sm[1] - CY).toFixed(1)}px) scale(${sm[2].toFixed(2)})`; { const cut = (175 - (sm[0] - 43 * sm[2])) / sm[2]; chip.style.clipPath = cut > 0 ? `inset(0 0 0 ${cut.toFixed(1)}px)` : 'none'; } if (!(tk++ % 3)) burst(sm[0], sm[1], '#ffb347', 1); requestAnimationFrame(tick); }; tick(); });
        const sx = last[0] - CX, ey = -70, sy = last[1] - CY, fk = []; for (let i = 0; i <= 14; i++) { const u = i / 14; fk.push({ transform: `translate(-50%,-50%) translate(${(sx * (1 - u)).toFixed(1)}px,${(sy + (ey - sy) * u * (1.5 - .5 * u)).toFixed(1)}px) scale(${(u < .9 ? (.92 - .1 * Math.sin(u * 3.1)) * (1.05 + .1 * u) : (1.05 + .1 * u) * (.92 + (u - .9) * 4.6)).toFixed(2)},${(u < .9 ? (1 + .28 * Math.sin(Math.min(1, u / .9) * 3.1)) * (1.05 + .1 * u) : (1.05 + .1 * u) * (1 - (u - .9) * 2.4)).toFixed(2)}) rotate(${(Math.sin(u * 9) * 5 * (1 - u)).toFixed(1)}deg)` }); }
        WB.sfx.whoosh && WB.sfx.whoosh(); const fdur = D(420), ftr = setInterval(() => { const u = Math.min(1, (performance.now() - ft0) / fdur), yy = sy + (ey - sy) * u * (1.5 - .5 * u); burst(CX + sx * (1 - u), CY + yy, '#ffb347', 2); burst(CX + sx * (1 - u) + (Math.random() - .5) * 16, CY + yy, '#fff2a8', 1); }, 30), ft0 = performance.now();
        chip.style.opacity = '1'; chip.style.clipPath = 'none'; const fly = chip.animate(fk, { duration: fdur, easing: 'linear', fill: 'forwards' }); await fly.finished.catch(() => {}); clearInterval(ftr);
      } else {
      // stage 1: the chip leaves the wheel pointer and curves over to the host's hand. stage 2: he tosses it up, it arcs over and drops onto the win amount
      const W0 = [-124, -309], Cc = [-70, -330], H0 = [-4, -311], N = 20;
      const q1 = u => [(1 - u) * (1 - u) * W0[0] + 2 * (1 - u) * u * Cc[0] + u * u * H0[0], (1 - u) * (1 - u) * W0[1] + 2 * (1 - u) * u * Cc[1] + u * u * H0[1]];
      const q2 = u => [-4 * (1 - u), -311 + 241 * u - 800 * u * (1 - u)];
      const frames = (q, sc, rot, sx) => { const kf = []; for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = q(u), k = sc(u); kf.push({ transform: `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(k * (sx ? sx(u) : 1)).toFixed(2)},${k.toFixed(2)}) rotate(${rot(u).toFixed(0)}deg)`, opacity: 1 }); } return kf; };
      const trailer = (q, dur) => { const t0 = performance.now(); return setInterval(() => { const u = Math.min(1, (performance.now() - t0) / dur), [x, y] = q(u); burst(CX + x, CY + y, '#ffb347', 3); burst(CX + x + (Math.random() - .5) * 14, CY + y + (Math.random() - .5) * 14, '#fff2a8', 2); }, 28); };
      chip.style.display = 'flex'; WB.sfx.whoosh && WB.sfx.whoosh(); S.plate.glow = 1; tween(S.plate, { glow: 0 }, 400); WB.host && WB.host.catchMode();
      const d1 = D(480), tr1 = trailer(q1, d1);
      const f1 = chip.animate(frames(q1, u => .5 + .7 * Math.sin(Math.min(1, u * 1.2) * Math.PI / 2), u => 0, u => Math.min(1, .12 + u * 1.6)), { duration: d1, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
      await f1.finished.catch(() => {}); clearInterval(tr1); WB.sfx.chip && WB.sfx.chip(); burst(CX + H0[0], CY + H0[1], '#fff2a8', 10);
      if (WB.host) { WB.host.toss(); } await sleep(150); WB.sfx.whoosh && WB.sfx.whoosh();
      const fdur = D(780), ftrail = trailer(q2, fdur);
      const fly = chip.animate(frames(q2, u => 1.2 - u * .2, u => 0), { duration: fdur, easing: 'linear', fill: 'forwards' });
      await fly.finished.catch(() => {}); clearInterval(ftrail);
      }
      chip.getAnimations().forEach(a => a.cancel()); chip.style.display = 'none'; WB.sfx.combine && WB.sfx.combine(); burst(CX, CY - 50, '#ff7a3c', 18); burst(CX, CY, '#fff2a8', 12); shake = Math.max(shake, 12); burst(CX, CY - 70, '#ffd24a', 26); burst(CX, CY - 70, '#ffffff', 14); WB.impact && WB.impact(CX, CY - 70);
      const t0 = performance.now(), dur = D(460); el.classList.add('boost');
      el.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.4)', offset: .35 }, { transform: 'translate(-50%,-50%) scale(1.15)' }], { duration: dur, easing: BOUNCE, fill: 'forwards' });
      WB.sx && WB.sx.startLoop('coin-count'); await new Promise(res => { const tick = () => { const p = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - p, 3); show(baseMoney + (finalMoney - baseMoney) * e); p < 1 ? requestAnimationFrame(tick) : res(); }; tick(); }); WB.sx && WB.sx.stopLoop('coin-count');
      WB.sfx.coin && WB.sfx.coin(); burst(CX, CY, '#fff2a8', 14);
      await sleep(300);                                          // hold the multiplied value
    }
    // fly to the banner: whoosh, a sparkle trail along the path, shrinking as it lands
    WB.sfx.fly && WB.sfx.fly(); $('banner').classList.add('target');
    const dur = D(420), t1 = performance.now(), trail = setInterval(() => { const p = Math.min(1, (performance.now() - t1) / dur); burst(CX + (Math.random() - .5) * 40, CY + (BY - CY) * p * p, '#ffe08a', 3); }, 45);
    const fl = el.animate([{ transform: 'translate(-50%,-50%) scale(1.15)', opacity: 1 }, { transform: 'translate(-50%,-50%) translate(0px,-18px) scale(1.3)', opacity: 1, offset: .15 }, { transform: 'translate(-50%,-50%) translate(0px,249px) scale(.5)', opacity: .9 }], { duration: dur, easing: 'cubic-bezier(.55,0,.85,.45)', fill: 'forwards' });
    await fl.finished.catch(() => {}); clearInterval(trail);
    el.style.opacity = 0; el.classList.remove('boost'); el.getAnimations().forEach(a => a.cancel()); inWin = false; el.style.visibility = 'hidden'; el.innerHTML = ''; el._s = ''; // empty it too: some Android GPUs kept showing the old layer after opacity 0
    bannerWin(accTotal, false); hud(); burst(CX, BY, '#ffd24a', 16); WB.sfx.landed && WB.sfx.landed();
    const bs = $('bshine'); bs.classList.remove('go'); void bs.offsetWidth; bs.classList.add('go'); bt.classList.remove('pop'); void bt.offsetWidth; bt.classList.add('pop');
    $('banner').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: D(300), easing: BOUNCE });
    await sleep(200); $("banner").classList.remove("target");
  }

  async function animateSteps(rec) {
    let idx = 0, acc = 0;
    for (const st of rec.steps) {
      for (const c of st.cells) board[c.r][c.y].hl = 1; tween(S, { }, 1); dimOthers = 1;
      const winMoney = st.stepWinUnits / WB.cfg.payUnitDivisor * bet(), baseMoney = st.stepUnits / WB.cfg.payUnitDivisor * bet(), prevAcc = acc; acc += winMoney; S.runWin += winMoney; WB.sfx.win(idx);
      WB.host && st.multUsed <= 1 && WB.host.cheer();
      await winSequence(baseMoney, winMoney, st.multUsed, acc);
      for (const c of st.removed) { const sp = board[c.r][c.y]; burst(sp.x + 50, sp.y + 50, (WB.skin.symbols[sp.sym] || {}).color || '#fff', 8); tween(sp, { s: .2, a: 0 }, 220); }
      if (st.toWild.length) { for (const c of st.toWild) tween(board[c.r][c.y], { s: 1.28 }, 170, ease.out || undefined); await sleep(180);
        for (const c of st.toWild) tween(board[c.r][c.y], { s: .05 }, 120); await sleep(125); }
      for (const c of st.toWild) { const sp = board[c.r][c.y]; sp.hl = 0; sp.sym = 'W'; sp.gold = false; sp.s = .05; tween(sp, { s: 1 }, 380, ease.back); burst(sp.x + 50, sp.y + 50, '#ffc83d', 34); burst(sp.x + 50, sp.y + 50, '#fff', 12); }
      st.toWild.length ? WB.sfx.wild() : WB.sfx.pop(); shake = Math.min(12, 3 + st.cells.length); await sleep(S.turbo ? 120 : 320);
      const proms = [];
      for (let r = 0; r < R; r++) {
        const rem = new Set(st.removed.filter(c => c.r === r).map(c => c.y)); const keep = []; for (let y = 0; y < ROWS; y++) if (!rem.has(y)) keep.push(board[r][y]);
        const nNew = ROWS - keep.length, col = [];
        for (let i = 0; i < nNew; i++) { const spw = st.spawns.find(s => s.r === r && s.y === i); const sp = sprite(spw.sym, spw.gold, r, i); sp.y = GY - (nNew - i) * CELL - 10; col.push(sp); }
        keep.forEach(k => col.push(k)); col.forEach((sp, y) => { sp.hl = 0; proms.push(tween(sp, { y: GY + y * CELL }, 300, ease.back)); }); board[r] = col;
      }
      dimOthers = 0; await Promise.all(proms);
      if (st.spread) { // a Wild on the board throws Wild cards that land on other tiles and turn them into Wilds
        const src = board[st.spread.from.r][st.spread.from.y]; WB.sfx.wild(); src.shk = 7; tween(src, { s: 1.15 }, 250); await sleep(480);
        const ends = st.spread.to.map(async (t, i) => { await sleep(i * 170); const sp = board[t.r][t.y];
          const fl = { x: src.x, y: src.y, s: 1, rot: 0 }; flyers.push(fl); WB.sfx.whoosh && WB.sfx.whoosh();
          const trail = setInterval(() => burst(fl.x + 50, fl.y + 50, '#ffc83d', 3), 40);
          tween(fl, { rot: 6.28 }, 520); tween(fl, { s: 1.2 }, 260); await tween(fl, { x: sp.x, y: sp.y }, 520, ease.out); clearInterval(trail);
          flyers.splice(flyers.indexOf(fl), 1); sp.hl = 0; sp.sym = 'W'; sp.gold = false; sp.s = 1.4; tween(sp, { s: 1 }, 320, ease.back); burst(sp.x + 50, sp.y + 50, '#ffc83d', 26); burst(sp.x + 50, sp.y + 50, '#fff', 10); WB.sfx.wild(); shake = Math.max(shake, 5); });
        await Promise.all(ends); src.shk = 0; tween(src, { s: 1 }, 160); await sleep(320); }
      await plateAdvance(); idx++; await sleep(S.turbo ? 50 : 220);
    }
    return acc;
  }

  async function celebrate(totalX, money) { const tier = WB.tierFor(WB.cfg, totalX); if (!tier) return; if (!/SUPER/i.test(tier)) shake = 14; WB.host && WB.host.celebrate(/SUPER/i.test(tier) ? 'Sobrang laki!' : /MEGA/i.test(tier) ? 'Grabe, mega!' : 'Malaki ang panalo!'); await WB.screens.winOverlay(tier, money, totalX, !!S.auto); }

  async function playOne(rec) { S.idx = 0; resetPlateKeep(); await spinReels(rec); const total = await animateSteps(rec); if (total > 0) { bannerWin(total, true); await sleep(500); } WB.setBoard(rec.final); return total; }
  function resetPlateKeep() { if (!S.inFS) resetPlate(); }

  // tap a symbol (when idle) to see its payout values; scatter and wild show their rule
   const hideSymPop = () => { selCell = null; const p = $('sympop'); if (p) p.classList.remove('on'); };
  function symPop(x, y) {
    const r = Math.floor((x - GX) / CELL), yy = Math.floor((y - GY) / CELL), c = WB.cfg;
    if (r < 0 || r >= R || yy < 0 || yy >= ROWS || !board[r] || !board[r][yy]) { hideSymPop(); return; }
    const sym = board[r][yy].sym; selCell = { r, y: yy }; let p = $('sympop'); if (!p) { p = document.createElement('div'); p.id = 'sympop'; stage.appendChild(p); p.onclick = hideSymPop; }
    const cvs = document.createElement('canvas'); cvs.width = cvs.height = 160; WB.skin.drawSymbol(cvs.getContext('2d'), sym, 0, 0, 160, false, 0);
    const txt = sym === c.scatter ? `${c.freeSpins.trigger} Scatter symbols will trigger free spins.` : sym === c.wild ? 'Wild substitutes for all symbols except Scatter.' : null;
    // layout from the reference video: [table | symbol] with the popup's symbol exactly on top of the tapped one; flips when there is no room to the left
    const w = txt ? 300 : 200, cl = GX + r * CELL, iconRight = cl + CELL - w >= 4, px = iconRight ? cl + CELL - w : cl, py = GY + yy * CELL;
    p.innerHTML = ''; p.className = (txt ? 'txt ' : 'tbl ') + (iconRight ? 'ir ' : 'il ') + 'on'; p.appendChild(cvs);
    const v = document.createElement('div'); v.className = 'pv';
    v.innerHTML = txt ? `<span class="pt">${txt}</span>` : [5, 4, 3].map((n, i) => `<div><span>${n}</span><b>${c.pay[sym][2 - i]}</b></div>`).join('');
    p.appendChild(v);
    p.style.width = w + 'px'; p.style.height = CELL + 'px'; p.style.left = px + 'px'; p.style.top = py + 'px';
    // stays open until the next tap, the popup itself is tapped, or a spin starts
  }
  // Buy Free Spins: pay costX x bet, the main spin lands 3 scatters on random reels, then the normal free-spins flow runs.
  function buyOne() {
    if (S.busy || S.auto || S.inFS || !WB.cfg.featureBuy.enabled) return; const cost = r2(bet() * WB.cfg.featureBuy.costX); if (S.balance < cost) { S.buyQueue = 0; toast('Insufficient balance'); return; }
    S.force = { buy: true, grid: () => { const g0 = WB.newGrid(WB.cfg, WB.rng, 'base').map(c => c.map(x => x.sym === WB.cfg.scatter ? { sym: 'K', gold: false } : x)); const reels = [0, 1, 2, 3, 4].sort(() => WB.rng.next() - .5).slice(0, WB.cfg.freeSpins.trigger);
      for (const r of reels) g0[r][WB.rng.int(ROWS)] = { sym: WB.cfg.scatter, gold: false }; return g0; } };
    WB.spin();
  }
  WB.buyFreeSpins = (qty) => { S.buyQueue = Math.max(0, (qty || 1) - 1); buyOne(); };   // quantity N = N bought rounds played back to back at the chosen bet
  WB.toast = toast;
  WB.spin = async function () {
    hideSymPop();
    if (S.busy) { S.stopReq = true; return; }
    if (S.balance < bet() && !S.force) { toast('Insufficient balance'); S.auto = 0; hud(); return; }
    const cost = (S.force && S.force.buy) ? r2(bet() * WB.cfg.featureBuy.costX) : bet();
    inWin = false; { const wp = $('winpop'), ch = $('multchip'); wp.getAnimations().forEach(a => a.cancel()); wp.style.opacity = 0; wp.classList.remove('boost'); wp.style.visibility = 'hidden'; wp.innerHTML = ''; wp._s = ''; ch.getAnimations().forEach(a => a.cancel()); ch.style.display = 'none'; } // clear any win text left from the last spin
    S.busy = true; S.balance = r2(S.balance - cost); S.runWin = 0; S.spinNo++; WB.betSuck(); resumeTicker(); WB.host && WB.host.talk('spin', .22); hud();
    const opts = {}, fo = S.force; if (fo) { opts.forceGrid = fo.grid && fo.grid(); if (fo.retrig) opts.forceRetrig = fo.retrig(); S.force = null; }
    const round = fo && fo.round ? fo.round() : WB.playRound(WB.cfg, WB.rng, opts); S.lastRound = round; const b = bet();
    S.inFS = false; await playOne(round.main);
    if (round.triggered) {
      if (S.turbo) { S.turbo = false; hud(); } // entering free spins (scatter mode) switches Turbo off (Josh, Dec 10); the player can turn it back on
      const add = round.fsInitial;
      for (let r = 0; r < R; r++) for (let y = 0; y < ROWS; y++) if (board[r][y].sym === WB.cfg.scatter) { board[r][y].hl = 1; burst(board[r][y].x + 50, board[r][y].y + 50, '#7cf7ff', 20); }
      await sleep(1700); WB.host && WB.host.celebrate('Libreng Spins!'); await WB.whiteFlashIn(S.turbo ? 150 : 330); WB.fsStartEarly = () => { S.inFS = true; S.fsLeft = add; resetPlate(); hud(); }; const ip = WB.screens.fsIntro(add); setTimeout(() => WB.whiteFlashOut(S.turbo ? 220 : 480), 120); await ip;
      WB.fsStartEarly = null; S.inFS = true; S.fsLeft = add; hud(); await sleep(350); let left = add;
      for (const sp of round.free) { left--; S.fsLeft = left; hud(); await playOne2(sp);
        if (sp.retrigAdded) { WB.sfx.retrig && WB.sfx.retrig(); const from = sp.spinsLeftAfter - sp.retrigAdded; S.fsLeft = from; hud(); await WB.screens.badge(sp.retrigAdded, v => { S.fsLeft = from + v; hud(); }); S.fsLeft = sp.spinsLeftAfter; left = sp.spinsLeftAfter; hud(); }
        const spX = sp.totalUnits / WB.cfg.payUnitDivisor, tr = WB.tierFor(WB.cfg, spX); if (tr) await WB.screens.winOverlay(tr, spX * b, spX, true); await sleep(250); }
      const backToBase = () => { S.inFS = false; S.fsLeft = 0; board.forEach(col => col.forEach(sp => { sp.hl = 0; })); dimOthers = 0; dimShown = 0; selCell = null; S.idx = 0; S.plate.pos = 0; S.plate.spinT = 0; const v = plateVals(0); S.plate.vals = v; S.plate.old = v; S.plate.p = 1; S.plate.fs = false; hud(); }; // snap back to x1, no animation
 WB.fsEndEarly = backToBase; await WB.screens.fsTotal(round.free.length, round.fsX * b);
      WB.fsEndEarly = null; backToBase(); if (round.capped) await WB.showBanner('MAX WIN x' + WB.cfg.maxWinX, 1200);
    }
    S.runWin = r2(round.totalX * b); S.balance = r2(S.balance + S.runWin);
    if (round.totalX > 0) { bannerWin(S.runWin, true); hud(); } else hud();
    S.history.unshift({ id: String(212996000 + S.spinNo * 7) + String(Math.floor(Math.random() * 1e9)), ts: new Date(), bet: cost, win: S.runWin, bal: S.balance, size: S.size, level: S.level, grid: WB.deepClone(round.main.final), fs: round.triggered ? round.free.length : 0, mult: round.main.multEnd.value });
    if (round.totalX > 0 && !round.triggered) await celebrate(round.totalX, S.runWin);
    S.busy = false; hud();
    if (S.buyQueue > 0) { S.buyQueue--; setTimeout(buyOne, S.turbo ? 500 : 1100); return; }
    if (S.auto > 0) { S.auto--; hud(); if (S.auto > 0 && S.balance >= bet()) setTimeout(WB.spin, S.turbo ? 580 : 500); else { S.auto = 0; hud(); } }
  };
  async function playOne2(rec) { await spinReels(rec); const t = await animateSteps(rec); if (t > 0) { bannerWin(t, true); WB.host && WB.host.talk('win', .35); await sleep(700); } else { resumeTicker(); WB.host && WB.host.talk('lose', .3); } WB.setBoard(rec.final); return t; }
  WB.state.fsRecovery = null;

  // controls
  $('spin').onclick = () => WB.spin(); $('autostop').onclick = () => { S.auto = 0; if (S.busy) { document.body.classList.add('stopping'); const iv = setInterval(() => { if (!S.busy) { document.body.classList.remove('stopping'); clearInterval(iv); } }, 120); } hud(); }; cv.onclick = e => { if (S.busy) { S.stopReq = true; hideSymPop(); return; } if (e.offsetY < 218 && e.offsetX > 200) { WB.host && WB.host.poke(); return; } symPop(e.offsetX, e.offsetY); };
  const steps = () => { const set = new Map(); for (const s of WB.betSizes) for (const l of WB.betLevels) { if (!WB.validCombo(s, l)) continue; const t = +(s * l * WB.baseBet).toFixed(2); if (!set.has(t) || s > set.get(t).s) set.set(t, { s, l }); } return [...set.entries()].sort((a, b) => a[0] - b[0]); };
  function stepBet(d) { const arr = steps(); let i = arr.findIndex(a => a[0] === bet()); i = Math.max(0, Math.min(arr.length - 1, (i < 0 ? 0 : i) + d)); S.size = arr[i][1].s; S.level = arr[i][1].l; hud(); }
  $('bm').onclick = () => { if (!S.busy && !S.auto) stepBet(-1); }; $('bp').onclick = () => { if (!S.busy && !S.auto) stepBet(1); };
  $('turbo').onclick = () => { S.turbo = !S.turbo; toast(S.turbo ? 'Turbo Spin Enabled' : 'Turbo Spin Disabled'); hud(); };
  addEventListener('keydown', e => { if (e.code === 'Space' && $('splash').style.display === 'none') { e.preventDefault(); WB.spin(); } });
  resetPlate(); hud();
  WB.isIdle = () => !S.busy && !S.auto && !S.inFS;
  cv.addEventListener('pointermove', e => { if (WB.host) WB.host.lookAt(e.offsetX, e.offsetY); });
})(window);
