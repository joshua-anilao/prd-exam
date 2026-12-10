/* art.js - generated art pass (symbols, reel frame, bottom floor, buttons). Falls back to the code-drawn skin if an image is missing. */
(function (g) {
  const WB = g.WB = g.WB || {}, A = WB.art = { ok: false, useBorder: true }; // useBorder: gold sliced border (unlit studs) with the lights drawn in code
  const base = 'assets/art/', syms = {}, imgs = {};
  const load = (src) => g.WB_loadImg ? g.WB_loadImg(src) : Object.assign(new Image(), { src }); // retries on error (index.html)
  ['A', 'K', 'Q', 'J', 'T', 'P1', 'P2', 'P3', 'P4', 'W', 'S'].forEach(id => syms[id] = load(base + 'sym/' + id + '.webp'));
  imgs.frame = load(base + 'ui/reelframe.webp'); imgs.border = load(base + 'ui/reelborder.webp'); /* sliced border: empty groove, bulbs are drawn in code */ imgs.floor = load(base + 'bottom-bg.webp'); imgs.floorG = load(base + 'bottom-bg-gold.webp'); // gold floor in free spins
  const rdy = (i) => i && i.complete && i.naturalWidth > 0;
  const skin = WB.skin, orig = skin.drawSymbol;
  skin.drawSymbol = function (ctx, id, x, y, s, gold, t) {
    const im = syms[id];
    if (!rdy(im)) return orig.call(this, ctx, id, x, y, s, gold, t);
    const big = id === 'A' || id === 'K' || id === 'Q' || id === 'J', pad = s * (big ? .16 : (id === 'W' || id === 'S') ? -.005 : .105), w = s - pad * 2, k = Math.min(w / im.naturalWidth, w / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
    ctx.save();
    if (gold) { // gold-framed tile behind the symbol
      const R = s * .14, X = x + pad * .6, Y = y + pad * .6, Wd = s - pad * 1.2;
      ctx.beginPath(); ctx.moveTo(X + R, Y); ctx.arcTo(X + Wd, Y, X + Wd, Y + Wd, R); ctx.arcTo(X + Wd, Y + Wd, X, Y + Wd, R); ctx.arcTo(X, Y + Wd, X, Y, R); ctx.arcTo(X, Y, X + Wd, Y, R); ctx.closePath();
      ctx.fillStyle = 'rgba(255,200,61,.18)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = `hsl(${42 + Math.sin(t / 200) * 6},100%,${58 + Math.sin(t / 150) * 8}%)`; ctx.shadowColor = '#ffc83d'; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
    }
    let rest = false;
    if (id === 'W' || id === 'S') { // resting WILD / Scatter: one ping-pong scale-up when it lands; glow only while it is not moving
      const gy = A._gy || 236, cl = A._cell || 94, f = (y - gy) / cl, dist = Math.abs(f - Math.round(f));
      rest = dist < .03; A._land = A._land || {};
      if (rest && t) { const k = id + '|' + Math.round(x) + '|' + Math.round(f); let e = A._land[k]; if (!e || t - e.seen > 120) e = A._land[k] = { t0: t }; e.seen = t;
        const p = (t - e.t0) / 450; if (p >= 0 && p < 1) { const sc = 1 + .4 * Math.sin(Math.PI * p), cx2 = x + s / 2, cy2 = y + s / 2; ctx.translate(cx2, cy2); ctx.scale(sc, sc); ctx.translate(-cx2, -cy2); } }
    }
    if (rest) { // soft pulsing glow behind WILD / Pinas-Scatter
      const cx = x + s / 2, cy = y + s / 2, pu = .92 + .08 * Math.sin((t || 0) / 280), r = s * .68 * pu, g = ctx.createRadialGradient(cx, cy, s * .08, cx, cy, r);
      const c = id === 'W' ? '255,205,70' : '255,120,210'; g.addColorStop(0, 'rgba(255,255,230,.9)'); g.addColorStop(.35, 'rgba(' + c + ',.65)'); g.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(im, x + (s - dw) / 2, y + (s - dh) / 2, dw, dh);
    if (rest && t) { // shine: a diagonal light band sweeps over the WILD / Pinas-Scatter art every few seconds, only where the art is opaque
      const per = 2800, ph = ((t + (x * 7 + y * 3) % 900) % per) / 620; // one 620 ms sweep per cycle, tiles slightly out of step
      if (ph < 1) { const w2 = Math.ceil(dw), h2 = Math.ceil(dh), sc = A._shine || (A._shine = document.createElement('canvas')); if (sc.width < w2 || sc.height < h2) { sc.width = Math.max(sc.width, w2); sc.height = Math.max(sc.height, h2); }
        const c2 = sc.getContext('2d'); c2.clearRect(0, 0, sc.width, sc.height); c2.globalCompositeOperation = 'source-over'; c2.drawImage(im, 0, 0, dw, dh); c2.globalCompositeOperation = 'source-in';
        const cxp = -dw * .3 + ph * dw * 1.6, g2 = c2.createLinearGradient(cxp - dw * .16, 0, cxp + dw * .16, dh * .45); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.5, 'rgba(255,255,255,.6)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
        c2.fillStyle = g2; c2.fillRect(0, 0, dw, dh); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(sc, 0, 0, dw, dh, x + (s - dw) / 2, y + (s - dh) / 2, dw, dh); ctx.globalCompositeOperation = 'source-over'; } }
    ctx.restore();
  };
  const lamps = {}; A.purge = () => { for (const k in lamps) delete lamps[k]; A._dots = null; A._shine = null; };
  const lamp = (h) => lamps[h] || (lamps[h] = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.3, `hsla(${h * 15},100%,62%,.8)`); r.addColorStop(1, `hsla(${h * 15},100%,55%,0)`); x.fillStyle = r; x.fillRect(0, 0, 32, 32); return c; })());
  // reel container + bottom floor. Returns true when drawn (game.js then skips its code-drawn frame).
  A.staticKey = () => [rdy(imgs.frame), rdy(imgs.border), !!A.useBorder, rdy(imgs.floor), rdy(imgs.floorG)].join();
  A.reelStatic = function (ctx, GY, H, rows, CELL, GX, cols) { A.layered = true; A.reelBg(ctx, GY, H, rows, CELL, 0, GX, cols, true); }; // floor, interior and frame only (game.js caches these)
  A.reelBg = function (ctx, GY, H, rows, CELL, t, GX, cols, staticOnly) {
    A._gy = GY; A._cell = CELL;
    if (!rdy(imgs.frame)) return false;
    const drawStatic = staticOnly || !A.layered;
    // frame interior (measured on the art) is fitted exactly onto the symbol grid. Preferred: the empty sliced border (bulbs drawn in code); fallback: the baked-bulb frame.
    const BD = A.useBorder && rdy(imgs.border), FR = BD ? imgs.border : imgs.frame, ix = BD ? 15 / 482 : 13 / 362, iy = BD ? 14 / 396 : 12 / 297, iw = BD ? 452 / 482 : 336 / 362, ih = BD ? 366 / 396 : 272 / 297;
    const gw = cols * CELL, gh = rows * CELL, dw = gw / iw, dh = gh / ih, fx = GX - ix * dw, fy0 = GY - iy * dh;
    const FL = WB.state && WB.state.inFS && rdy(imgs.floorG) ? imgs.floorG : imgs.floor;
    const fy = fy0 + dh - (BD ? 10 : 40); if (drawStatic && rdy(FL)) { ctx.drawImage(FL, 0, fy, 512, H - fy); }
    if (BD && drawStatic) { // the sliced border has a transparent centre: paint the reel interior (dark purple + LED dot grid) behind the symbols
      const g0 = ctx.createLinearGradient(0, GY, 0, GY + gh); g0.addColorStop(0, '#3a1236'); g0.addColorStop(1, '#2a0d2a'); ctx.fillStyle = g0; ctx.fillRect(GX, GY, gw, gh);
      if (!A._dots) { const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'); x.fillStyle = 'rgba(255,170,230,.20)'; x.fillRect(4, 4, 2, 2); A._dots = c; } ctx.fillStyle = ctx.createPattern(A._dots, 'repeat'); ctx.fillRect(GX, GY, gw, gh); }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (drawStatic) ctx.drawImage(FR, fx, fy0, dw, dh);
    if (staticOnly) return true;
    // LED bulbs sit exactly on the painted studs of the border (positions measured on the 964x792 art).
    // idle: slow colour shift red/orange/yellow. spinning: fast chase. win: all bulbs blink. free spins: warm gold.
    const T = t || 0, S = WB.state || {}, busy = !!S.busy, fs = !!S.inFS, win = T < (S.blinkUntil || 0);
    if (BD) {
      if (!A._bulbs) { const B = [], top = [64, 106, 147, 189, 233, 275, 325, 386, 449, 512, 575, 635, 691, 733, 776, 818, 858, 900], bot = [64, 107, 150, 194, 235, 276, 317, 358, 400, 440, 481, 522, 563, 604, 645, 686, 727, 770, 818, 859, 902], side = [48, 91, 134, 176, 218, 261, 305, 349, 393, 438, 480, 523, 567, 609, 652, 695, 738];
        B.push([25, 16]); top.forEach(x => B.push([x, 13])); B.push([941, 16]); side.forEach(y => B.push([951, y])); B.push([941, 773]); bot.slice().reverse().forEach(x => B.push([x, 773])); B.push([25, 773]); side.slice().reverse().forEach(y => B.push([14, y])); A._bulbs = B; }
      const B = A._bulbs, n = B.length, PAL = [2, 24, 46], CB = A._cb || (A._cb = []); // red, orange, yellow
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const x = fx + B[i][0] / 964 * dw, y = fy0 + B[i][1] / 792 * dh; let hue, a;
        if (win) { const on = ((i + Math.floor(T / 170)) & 1) === 0; a = on ? 1 : .18; hue = on ? PAL[(i + Math.floor(T / 340)) % 3] : 30; }
        else if (busy) { const ph = (i - T / 55) % 8; a = ph < 0 ? ph + 8 : ph; a = a < 3 ? 1 - a / 3 : .15; hue = PAL[(i + Math.floor(T / 120)) % 3]; }
        else { const alt = (i & 1) ? Math.sin(T / 900) : -Math.sin(T / 900); a = .4 + .4 * (alt * .5 + .5); hue = PAL[(Math.floor(T / 1400) + i) % 3]; }
        if (fs && !win) hue = 40;
        const spr = lamp(Math.round(hue / 15) % 24); ctx.globalAlpha = a; ctx.drawImage(spr, x - 11, y - 11, 22, 22);
        if (a > .45) { const q = Math.round(Math.min(1, a) * 16); (CB[q] || (CB[q] = [])).push(x, y); } // bright core, batched below
      }
      ctx.fillStyle = '#fff1c0'; for (let q = 0; q <= 16; q++) { const L = CB[q]; if (!L || !L.length) continue; ctx.globalAlpha = q / 16; ctx.beginPath(); for (let j = 0; j < L.length; j += 2) { ctx.moveTo(L[j] + 2.4, L[j + 1]); ctx.arc(L[j], L[j + 1], 2.4, 0, 7); } ctx.fill(); L.length = 0; }
      ctx.restore();
    } else {
      const e = dw * 6.5 / 362, bx0 = fx + e, by0 = fy0 + e, bw = dw - e * 2, bh = dh - e * 2, per = 2 * (bw + bh), n = Math.round(per / 19.5), step = per / n;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        let d = i * step, x, y; if (d < bw) { x = bx0 + d; y = by0; } else if ((d -= bw) < bh) { x = bx0 + bw; y = by0 + d; } else if ((d -= bh) < bw) { x = bx0 + bw - d; y = by0 + bh; } else { d -= bw; x = bx0; y = by0 + bh - d; }
        const spr = lamp(3); ctx.globalAlpha = .6; ctx.drawImage(spr, x - 10, y - 10, 20, 20);
      }
      ctx.restore();
    }
    if (A.shimmer === undefined) A.shimmer = !/[?&]shimmer=0/.test(location.search) && !(function(k){try{return !!localStorage[k]}catch(e){return false}})('wb_noshim'); // on (Josh, Dec 10); Debug toggle or ?shimmer=0 turns it off
    // LED shimmer behind the symbols: diagonal light band sweeping over the dot grid + random twinkles
    if (!WB.lite && A.shimmer) { const SB = A._sb || (A._sb = []);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const x0 = GX, x1 = GX + gw, y0 = GY, y1 = GY + gh;
    for (let y = y0 + 4; y < y1; y += 9) for (let x = x0 + 4; x < x1; x += 9) {
      const band = Math.pow(Math.max(0, Math.sin((x + y * .7) / 70 - T / 650)), 8), h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, tw = Math.pow(Math.max(0, Math.sin(T / 420 + (h - Math.floor(h)) * 40)), 14);
      const a = .55 * band + .35 * tw; if (a < .08) continue; // skip the invisible base glow (the art already has the dot grid)
      const q = Math.min(16, Math.round(a * 16)), k = (band > .3 ? 17 : 0) + q; (SB[k] || (SB[k] = [])).push(x - 1, y - 1); // batch: dots with the same colour and alpha (1/16 steps) are filled in one go
    }
    for (let k = 0; k < 34; k++) { const L = SB[k]; if (!L || !L.length) continue; ctx.globalAlpha = (k % 17) / 16; ctx.fillStyle = k >= 17 ? '#ffe6b4' : '#ffbeeb'; ctx.beginPath(); for (let j = 0; j < L.length; j += 2) ctx.rect(L[j], L[j + 1], 2.4, 2.4); ctx.fill(); L.length = 0; } // ~30 fills a frame instead of ~700 (iPhone draws each blended fill separately)
    ctx.globalAlpha = 1;
        }
    ctx.restore(); return true;
  };
  if (rdy(imgs.frame) || true) document.body.classList.add('art');
  imgs.frame.addEventListener('giveup', () => document.body.classList.remove('art')); // only after all retries failed
})(typeof globalThis !== 'undefined' ? globalThis : window);
