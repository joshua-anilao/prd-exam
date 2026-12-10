// Left multiplier wheel + right host character, all drawn in code (original art, placeholder quality, no generated images).
(function (g) {
  const WB = g.WB = g.WB || {}, D2R = Math.PI / 180, now = () => performance.now();
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const H = WB.host = { m: 'idle', t0: 0, dur: 0, bubble: null, bt0: 0, bdur: 0, look: { x: 352, y: 110 }, blinkAt: 2500, blink: -1, last: now(), conf: [], hopT0: -1e4, dir: -1, idleOk: () => (WB.isIdle ? WB.isIdle() : true) };
  const set = (m, dur) => { H.m = m; H.t0 = now(); H.dur = dur; H.last = now(); };
  H.say = (txt, ms) => { H.bubble = txt; H.bt0 = now(); H.bdur = ms || 1800; };
  H.cheer = () => { H.cheerT = now(); if (H.videoOn()) { H.play('congrats', 2.6); return; } if (H.m !== 'celebrate') set('cheer', 900); };
  H.catchMode = () => { set('pull', 700); };
  H.spinWheel = () => { set('spin', 600); if (H.videoOn() && V.cur === 'idle') H.play('spin', WB.state && WB.state.turbo ? 3.2 : 2.4); };
  H.spinBack = () => { set('spinback', 520); };
  H.toss = () => { set('toss', 700); };
  H.hop = () => { H.hopT0 = now(); };
  H.celebrate = (txt) => { H.play('congrats', 1, true); set('celebrate', 2600); if (txt) H.say(txt, 1900); }; // confetti burst removed (Josh, Dec 10)
  const LINES = { spin: ['Good luck, ka-Pinas!', 'Sige, ikot na!', 'Tara, spin!', 'Abangan natin!'], lose: ['Muntik na!', 'Next na!', 'Laban lang!', 'Isa pa!'], win: ['Panalo!', 'Ayos!', 'Ang galing!', 'Ka-ching!'], big: ['Grabe!', 'Wow, ang laki!', 'Paldo na yan!'],
    amb: ['Swerte mo ba ngayon?', 'Ang gold frame, nagiging Wild!', 'Tingnan mo, tumataas ang multiplier!', 'Kawayan mo ako, kakaway ako!', 'Tatlong Scatter, Free Spins!', 'Pwedeng kumalat ang Wild!', 'Handa na ako, ikaw?', 'Pumili ng bet, tapos spin!', 'Simula pa lang ang x1!'], mult: ['Taas ang multiplier!', 'Tuloy-tuloy!', 'Pataas!', 'Mas mataas pa!'] };
  H.talk = (kind, p) => { if (p !== undefined && Math.random() > p) return; if (H.bubble && now() - H.bt0 < H.bdur - 300) return; const a = LINES[kind]; if (!a) return; let t = pick(a), n = 0; while (t === H.bubble && n++ < 4) t = pick(a); H.say(t, 1900); };
  H.lose = () => { H.talk('lose', .45); };
  H.nextAmb = now() + 9000;
  H.poke = () => { if (H.videoOn()) H.play('congrats', 2.6); set('wave', 1400); H.say(pick(['Good luck!', 'Handa ka na? Spin!', 'Swerte mo ba?', 'Simula pa lang ang x1!', 'Tara na!']), 1700); };
  H.lookAt = (x, y) => { H.look.x = x; H.look.y = y; H.last = Math.max(H.last, now() - 1000); };

  // ---- backdrop (stage with bunting, lights and a crowd)
  const BULBS = [[100,50],[106,61],[111,80],[111,140],[111,147],[111,161],[112,87],[112,93],[112,100],[112,106],[112,113],[112,120],[124,62],[124,160],[125,101],[125,107],[125,114],[125,120],[125,127],[125,134],[125,140],[129,72],[131,77],[134,87],[135,92],[136,98],[137,104],[137,110],[137,116],[137,122],[137,128],[137,134],[137,140],[137,159],[185,45],[224,29],[244,50],[302,72],[305,76],[307,39],[371,104],[371,128],[371,153],[371,159],[372,93],[375,82],[383,95],[383,101],[383,107],[383,114],[383,120],[383,127],[383,140],[383,147],[383,160],[384,88],[385,82],[387,76],[396,80],[396,93],[396,100],[396,106],[396,113],[396,120],[397,154],[397,161],[399,67],[408,50]];
  const LOGOB = window.WB_loadImg ? WB_loadImg('assets/art/ui/logo.webp') : Object.assign(new Image(), { src: 'assets/art/ui/logo.webp' });
  const BG = new Image(); let bgOk = false; BG.onload = () => { bgOk = true; }; BG.src = 'assets/bg/stage-blur.webp';
  const BEAMS = [[44, '#ff4d6d', 0], [118, '#4dd2ff', 1.3], [196, '#ffd24d', 2.4], [316, '#b86bff', .7], [394, '#5dff9a', 1.9], [468, '#ff8a3d', 3.1]];
  const SPK = Array.from({ length: 26 }, (_, i) => ({ x: (i * 97) % 512, y: (i * 53) % 200, r: 1 + (i % 4) * .8, ph: i * 1.7, sp: .2 + (i % 5) * .08 }));
  const mkGlow = () => { const GLOW = document.createElement('canvas'); GLOW.width = GLOW.height = 32; { const g = GLOW.getContext('2d'), rg = g.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, 'rgba(255,240,170,1)'); rg.addColorStop(.4, 'rgba(255,200,70,.55)'); rg.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = rg; g.fillRect(0, 0, 32, 32); } return GLOW; }; let GLOW = mkGlow();
  // sprites for the arch bulbs and sparkles: the same radial gradients, rendered once at 4x instead of ~55 new gradients every frame
  const mkSPR = () => (() => { const mk = (r, c0, c1) => { const c = document.createElement('canvas'); c.width = c.height = 72; const g = c.getContext('2d'); g.scale(4, 4); const rg = g.createRadialGradient(9, 9, 0, 9, 9, r); rg.addColorStop(0, c0); rg.addColorStop(1, c1); g.fillStyle = rg; g.fillRect(0, 0, 18, 18); return c; };
    return { on: mk(9, 'rgba(255,240,170,.95)', 'rgba(255,180,60,0)'), off: mk(5, 'rgba(255,200,90,.35)', 'rgba(255,180,60,0)'), spk: mk(9, 'rgba(255,240,200,.9)', 'rgba(255,200,120,0)') }; })(); let SPR = mkSPR();
  // iPhone can drop the pixels of offscreen canvases under memory pressure (after big videos): rebuild every cached sprite/layer
  H.purge = () => { H._wc = null; H._wck = ""; H._wcOk = ""; H._wcBadT = 0; GLOW = mkGlow(); SPR = mkSPR(); H._bgc = null; H._logo = null; H._bd = null; V.lastT = -1; };
  function archBulbs(ctx, t, party) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sp = party ? 130 : 230;
    ctx.save(); ctx.translate(256, 109); ctx.scale(1.1, 1.1); ctx.translate(-256, -109); // bulbs follow the zoomed background
    for (let i = 0; i < BULBS.length; i++) { const b = BULBS[i], k = .35 + .65 * Math.max(0, Math.sin(t / sp - (b[1] / 14) + (b[0] > 256 ? 0 : 1.6))), r = 9 * (.7 + .3 * k); ctx.globalAlpha = .95 * k; ctx.drawImage(GLOW, b[0] - r, b[1] - r, r * 2, r * 2); }
    ctx.restore();
    // light string down the right edge (fills the empty side)
    for (let j = 0; j < 14; j++) { const y = 14 + j * 14.5, x = 500 + Math.sin(j * .9) * 3, k = .4 + .6 * Math.max(0, Math.sin(t / sp - j * .55)), r = 8 * (.7 + .3 * k); ctx.globalAlpha = .95 * k; ctx.drawImage(GLOW, x - r, y - r, r * 2, r * 2); }
    ctx.restore();
  }
  function studioLights(ctx, st, t, party) {
    const sp = party ? 1.8 : 1, k = (party ? 1.3 : 1) * 1.1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // slow rotating light rays behind the sun
    ctx.translate(256, 112); ctx.rotate(t / 9000 * sp);
    for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); if (!H._rayG) { H._rayG = ctx.createLinearGradient(0, 0, 0, -230); H._rayG.addColorStop(0, 'rgba(255,214,120,.22)'); H._rayG.addColorStop(1, 'rgba(255,214,120,0)'); } ctx.fillStyle = H._rayG; ctx.globalAlpha = .55 * k; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(16, -230); ctx.lineTo(-16, -230); ctx.fill(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); if (ctx.resetTransform) ctx.resetTransform();
    ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // soft beams: layered fans so edges feather out
    for (const [x, col0, ph] of BEAMS) { const col = st.fs ? ['#ffd24d', '#ffb02e', '#fff0a0'][ph * 3 | 0 ? (ph * 3 | 0) % 3 : 0] : col0;
      const a = Math.sin(t / 1900 * sp + ph) * .42 + Math.sin(t / 3100 * sp + ph * 2) * .15 + (x < 256 ? .14 : -.14), len = 230;
      for (let L = 0; L < 4; L++) {
        const w = 10 + L * 11, ex = x + Math.sin(a) * len, ey = Math.cos(a) * len, nx = Math.cos(a), ny = -Math.sin(a);
        const g = ctx.createLinearGradient(x, 0, ex, ey); g.addColorStop(0, col); g.addColorStop(.7, 'rgba(0,0,0,0)');
        ctx.globalAlpha = (.07 + .02 * Math.sin(t / 700 + ph)) * k; ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x - 2 * nx, -2 * ny); ctx.lineTo(x + 2 * nx, 2 * ny); ctx.lineTo(ex + w * nx, ey + w * ny); ctx.lineTo(ex - w * nx, ey - w * ny); ctx.fill();
      }
      const f = ctx.createRadialGradient(x, 0, 0, x, 0, 26); f.addColorStop(0, 'rgba(255,255,255,.55)'); f.addColorStop(.3, col); f.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = .3; ctx.fillStyle = f; ctx.fillRect(x - 26, 0, 52, 26);
    }
    // moving follow-spots: soft cones sweeping the stage, each ending in a bright pool of light
    for (let i = 0; i < 4; i++) {
      const ph = i * 1.9, ox = [40, 170, 300, 372][i], tx = 271 + Math.sin(t / (1900 + i * 330) * sp + ph) * 150, ty = 150 + Math.sin(t / (2600 + i * 410) * sp + ph * 2) * 28,
        hue = st.fs ? 36 + 14 * Math.sin(t / 900 + ph) : (t / 45 * sp + i * 90) % 360, col = `hsl(${hue},100%,62%)`, dx = tx - ox, dy = ty + 4, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w1 = 2.5, w2 = 30 + 6 * Math.sin(t / 700 + ph);
      const g = ctx.createLinearGradient(ox, -4, tx, ty); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = .34 * k; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox - nx * w1, -4 - ny * w1); ctx.lineTo(ox + nx * w1, -4 + ny * w1); ctx.lineTo(tx + nx * w2, ty + ny * w2); ctx.lineTo(tx - nx * w2, ty - ny * w2); ctx.fill();
      const pg = ctx.createRadialGradient(tx, ty, 0, tx, ty, 46); pg.addColorStop(0, 'rgba(255,255,255,.75)'); pg.addColorStop(.35, col); pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.translate(tx, ty); ctx.scale(1, .36); ctx.translate(-tx, -ty); ctx.globalAlpha = .42 * k; ctx.fillStyle = pg; ctx.fillRect(tx - 46, ty - 46, 92, 92); ctx.restore();
      const fg = ctx.createRadialGradient(ox, 0, 0, ox, 0, 18); fg.addColorStop(0, 'rgba(255,255,255,.8)'); fg.addColorStop(.4, col); fg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = .5; ctx.fillStyle = fg; ctx.fillRect(ox - 18, 0, 36, 18);
    }
    // chasing bulbs on the centre arch
    for (let i = 0; i < 28; i++) {
      const ang = Math.PI + i / 27 * Math.PI, bx = 255 + Math.cos(ang) * 64, by = 116 + Math.sin(ang) * 69, on = (i + Math.floor(t / (party ? 70 : 130))) % 3 === 0;
      ctx.globalAlpha = 1; ctx.drawImage(on ? SPR.on : SPR.off, bx - 9, by - 9, 18, 18); // pre-rendered bulb sprites (same gradients, made once)
    }
    // drifting sparkles / bokeh
    for (const q of SPK) { const tw = .5 + .5 * Math.sin(t / 600 * q.sp * 3 + q.ph), y = (q.y - t / 40 * q.sp + 400) % 210; ctx.globalAlpha = .18 + .5 * tw * k * .7; ctx.drawImage(SPR.spk, q.x - q.r * 3, y - q.r * 3, q.r * 6, q.r * 6); }
    // floor colour wash
    const c = Math.floor(t / 2200) % 3, wc = ['#ff3d7f', '#3da8ff', '#ffc93d'][c], wg = ctx.createLinearGradient(0, 218, 0, 110); wg.addColorStop(0, wc); wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = (party ? .16 : .06) + .02 * Math.sin(t / 400); ctx.fillStyle = wg; ctx.fillRect(0, 110, 512, 108);
    ctx.restore();
  }
  function backdrop(ctx, st, t) {
    if (bgOk) {
      if (!st.fs) { if (!H._bgc) { const c = document.createElement('canvas'), S = 2; c.width = 512 * S; c.height = 218 * S; const g = c.getContext('2d'); g.scale(S, S); g.drawImage(BG, -25.6, -10.9, 563.2, 239.8); const hx = 271, gr = g.createRadialGradient(hx, 118, 38, hx, 118, 250); gr.addColorStop(0, 'rgba(6,2,22,0)'); gr.addColorStop(.45, 'rgba(6,2,22,.5)'); gr.addColorStop(1, 'rgba(6,2,22,.8)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 218); H._bgc = c; } ctx.drawImage(H._bgc, 0, 0, 512, 218); } // background + spotlight dim baked once
      else ctx.drawImage(BG, -25.6, -10.9, 563.2, 239.8); // background zoomed 10% (centre 256,109)
      if (st.fs) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = .62; ctx.fillStyle = '#ffc21a'; ctx.fillRect(0, 0, 512, 218); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .1 + .03 * Math.sin(t / 500); ctx.fillStyle = '#ffb000'; ctx.fillRect(0, 0, 512, 218); ctx.restore(); } // scatter mode: the whole stage turns yellow
      const party = H.m === 'celebrate';
      // spotlight look: the stage is dimmed, with a bright pool left round the host
      if (st.fs) { const hx = 271, g = ctx.createRadialGradient(hx, 118, 38, hx, 118, 250); g.addColorStop(0, 'rgba(6,2,22,0)'); g.addColorStop(.45, 'rgba(6,2,22,.5)'); g.addColorStop(1, 'rgba(6,2,22,.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 218); }
      studioLights(ctx, st, t, party); archBulbs(ctx, t, party);
      { const hx = 271 + 6 * Math.sin(t / 2300), fl = .92 + .08 * Math.sin(t / 430); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const cg = ctx.createLinearGradient(0, 0, 0, 218); cg.addColorStop(0, 'rgba(255,238,190,.52)'); cg.addColorStop(.7, 'rgba(255,226,150,.26)'); cg.addColorStop(1, 'rgba(255,214,120,.05)');
        ctx.globalAlpha = fl; ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(hx - 14, 0); ctx.lineTo(hx + 14, 0); ctx.lineTo(hx + 112, 218); ctx.lineTo(hx - 112, 218); ctx.closePath(); ctx.fill();
        const pg = ctx.createRadialGradient(hx, 200, 0, hx, 200, 120); pg.addColorStop(0, 'rgba(255,236,170,.38)'); pg.addColorStop(1, 'rgba(255,200,90,0)'); ctx.save(); ctx.translate(0, 200); ctx.scale(1, .28); ctx.translate(0, -200); ctx.fillStyle = pg; ctx.fillRect(hx - 130, 80, 260, 240); ctx.restore();
        const lg = ctx.createRadialGradient(hx, 0, 0, hx, 0, 30); lg.addColorStop(0, 'rgba(255,255,235,.9)'); lg.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = lg; ctx.fillRect(hx - 30, 0, 60, 30); ctx.restore(); }
      if (LOGOB.complete && LOGOB.naturalWidth) { const lw = 112, lh = lw * LOGOB.naturalHeight / LOGOB.naturalWidth; if (!H._logo) { const S = 3, c = document.createElement('canvas'); c.width = Math.ceil((lw + 6) * S); c.height = Math.ceil((lh + 6) * S); const g = c.getContext('2d'); g.scale(S, S); g.filter = 'blur(.5px) brightness(.92)'; g.drawImage(LOGOB, 3, 3, lw, lh); H._logo = c; } /* blur + brightness baked once (a canvas filter every frame is slow on phones) */ ctx.globalAlpha = .8; ctx.drawImage(H._logo, 448 - lw / 2 - 3, 50 - lh / 2 - 3, lw + 6, lh + 6); ctx.globalAlpha = 1; }
      ctx.globalAlpha = .02 + .02 * Math.sin(t / 600) + (party ? .08 : 0); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(0, 0, 512, 218); ctx.globalAlpha = 1;
      return;
    }
    return backdropCode(ctx, st, t);
  }
  function backdropCode(ctx, st, t) {
    const n = now(), gr = ctx.createLinearGradient(0, 0, 0, 218); gr.addColorStop(0, st.fs ? '#3a1a6a' : '#2a2570'); gr.addColorStop(1, st.fs ? '#7a2a7a' : '#6a2c6e');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 512, 218);
    const party = H.m === 'celebrate', cheerLv = party ? 1 : (n - (H.cheerT || -1e4) < 1000 ? .6 : 0);
    ctx.globalAlpha = .16 + .06 * Math.sin(t / 700) + (party ? .12 : 0); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.ellipse(352, 60, 150, 110, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    // sweeping spotlights
    for (const [x, ph, c] of [[40, 0, '255,220,140'], [300, 2.1, '140,200,255'], [470, 4.2, '255,150,200']]) {
      const ang = Math.sin(t / (party ? 500 : 1700) + ph) * .38, ex = x + Math.tan(ang) * 200, g2 = ctx.createLinearGradient(x, 0, ex, 200); g2.addColorStop(0, `rgba(${c},${party ? .34 : .2})`); g2.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(x - 4, -4); ctx.lineTo(x + 4, -4); ctx.lineTo(ex + 40, 205); ctx.lineTo(ex - 40, 205); ctx.closePath(); ctx.fill(); }
    // drifting bokeh
    for (let i = 0; i < 12; i++) { const x = ((i * 53 + t / (30 + (i % 3) * 14)) % 580) - 30, y = 46 + (i * 37) % 130 + Math.sin(t / 900 + i) * 9, r = 4 + (i % 4) * 2.5; ctx.globalAlpha = .1 + .07 * Math.sin(t / 600 + i * 2); ctx.fillStyle = ['#ffd98a', '#9ad7ff', '#ff9ad0'][i % 3]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    const cols = ['#ffc83d', '#ff5d8f', '#4fa8ff', '#6ee08a', '#ff8a3d'];
    for (let i = 0; i < 12; i++) { const x = 20 + i * 44, y = 4 + Math.sin(i * .9) * 3 + (i % 2 ? 6 : 0), sw = Math.sin(t / 420 + i) * (party ? 6 : 3); ctx.fillStyle = cols[i % 5]; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + sw, y + 28 + Math.sin(t / 380 + i) * 2); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 18; i++) { const x = 14 + i * 28, on = (i + Math.floor(t / (party ? 120 : 300))) % 3 === 0; ctx.fillStyle = on ? '#fff6c0' : 'rgba(255,240,180,.35)'; ctx.beginPath(); ctx.arc(x, 40 + Math.sin(i * .8) * 4, on ? 3.5 : 2.5, 0, 7); ctx.fill(); }
    // crowd: everyone sways and breathes, now and then someone waves or holds up a phone; on wins some cheer, on big wins everybody jumps with arms up
    for (let i = 0; i < 24; i++) {
      const lv = party || (cheerLv && i % 2 === 0) ? cheerLv : 0, jmp = lv ? Math.abs(Math.sin(t / 130 + i)) * 14 * lv : 0;
      const x = 10 + i * 22 + (i % 2) * 6 + Math.sin(t / (900 + i * 31) + i) * 2, y = 200 - (i % 3) * 5 + Math.sin(t / (420 + (i % 5) * 70) + i) * 2 - jmp, col = i % 2 ? '#1a1038' : '#24174a';
      const waving = !lv && ((Math.floor(t / 2600) + i * 7) % 13 === 0), phone = !lv && !waving && i % 7 === 3 && ((Math.floor(t / 3200) + i) % 3 === 0);
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
      if (lv) { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * 9, y + 6); ctx.lineTo(x + sd * (13 + Math.sin(t / 110 + i + sd) * 4), y - 12 - 8 * lv); ctx.stroke(); } }
      else if (waving) { ctx.beginPath(); ctx.moveTo(x + 9, y + 6); ctx.lineTo(x + 14 + Math.sin(t / 110) * 6, y - 14); ctx.stroke(); }
      else if (phone) { ctx.beginPath(); ctx.moveTo(x + 9, y + 6); ctx.lineTo(x + 11, y - 12); ctx.stroke(); ctx.fillStyle = '#e8f6ff'; ctx.fillRect(x + 7, y - 20, 8, 12); ctx.globalAlpha = .25; ctx.beginPath(); ctx.arc(x + 11, y - 16, 14, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 6 + (lv ? Math.sin(t / 90 + i) : 0), 9, 0, 7); ctx.fill(); ctx.fillRect(x - 11, y, 22, 26); }
    ctx.fillStyle = '#3a1226'; ctx.fillRect(0, 214, 512, 6);
  }

  // ---- wheel: segment s sits at angle (s - pos) * 30deg, 0deg = pointer on the right, higher steps below
  const WIMG = window.WB_loadImg ? WB_loadImg('assets/art/ui/wheel-blank.webp') : Object.assign(new Image(), { src: 'assets/art/ui/wheel-blank.webp' });
  const WIMGG = window.WB_loadImg ? WB_loadImg('assets/art/ui/wheel-blank-gold.webp') : Object.assign(new Image(), { src: 'assets/art/ui/wheel-blank-gold.webp' }); // scatter / free-spins wheel: gold and orange
  H.wheelImgs = [WIMG, WIMGG]; // the loading screen waits until these are decoded and the wheel has been drawn once (Josh, Dec 10: wheel showed late on iPhone)
  function wheel(ctx0, st, t) { let ctx = ctx0;
    const cx = 8, cy = 120, R = 158, seg = 30 * D2R, pos = st.pos || 0, fs = st.fs;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 512, 217); ctx.clip();
    ctx.translate(cx, cy); ctx.scale(1.1, 1.1); ctx.translate(-cx, -cy); // wheel +10%
    // spinning back to x1: whole wheel turns fast, drawn several times at smeared angles = angular motion blur
    const spin = (st.spinT || 0) * -4 * Math.PI, nowT = t; let sm = 0;
    if (H._lt !== undefined && nowT > H._lt) { const v = Math.abs(spin - H._ls) / (nowT - H._lt); sm = Math.min(1.1, v * 22); } H._lt = nowT; H._ls = spin;
    const hlF = (st.spinT || 0) > .001 ? 0 : 1; // no segment is highlighted while the wheel is resetting to x1
    const WI = fs && WIMGG.complete && WIMGG.naturalWidth > 0 ? WIMGG : WIMG, art = WI.complete && WI.naturalWidth > 0;
    const body = (extra, mode) => { // mode 1 = wheel image only (cheap blur pass), 2 = labels/wedge only
    if (mode === 1) { if (art) { const k = (R + 16) / (WI.naturalWidth * .496), rr = pos * seg * -H.dir + extra; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rr); ctx.scale(k, k); ctx.drawImage(WI, -WI.naturalWidth / 2, -WI.naturalHeight / 2); ctx.restore(); } return; }
    if (art && mode !== 2) { const k = (R + 16) / (WI.naturalWidth * .496), rr = pos * seg * -H.dir + extra; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rr); ctx.scale(k, k); ctx.drawImage(WI, -WI.naturalWidth / 2, -WI.naturalHeight / 2); ctx.restore(); }
    else if (!art) { ctx.fillStyle = '#1a1030'; ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8b04a'; ctx.lineWidth = 5; ctx.stroke(); }
    for (let s = Math.floor(pos) - 5; s <= Math.floor(pos) + 6; s++) {
      const a = H.dir * (s - pos) * seg + extra, near = Math.max(0, 1 - Math.abs(s - pos)) * hlF;
      ctx.beginPath(); if (art) { ctx.arc(cx, cy, R - 17, a - seg / 2 + .02, a + seg / 2 - .02); ctx.arc(cx, cy, 34, a + seg / 2 - .02, a - seg / 2 + .02, true); } else { ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a - seg / 2 + .012, a + seg / 2 - .012); } ctx.closePath();
      if (art && near <= 0) { if (fs) ctx.fillStyle = (s & 1) ? 'rgba(150,60,0,.30)' : 'rgba(255,240,150,.16)'; /* art wheel supplies the blue segment; gold wheel gets alternating shades so its turning reads */ } else if (near > 0) { const gg = ctx.createRadialGradient(cx, cy, 20, cx, cy, R); if (fs) { gg.addColorStop(0, '#fff3a6'); gg.addColorStop(1, '#ffd84a'); } else { gg.addColorStop(0, `rgba(255,${170 + 20 * near | 0},70,1)`); gg.addColorStop(1, `rgba(255,${198 + 14 * near | 0},96,1)`); } ctx.fillStyle = gg; }
      else ctx.fillStyle = (s & 1) ? (fs ? '#4a2278' : '#233f8e') : (fs ? '#37185e' : '#182c6a');
      if (!(art && near <= 0)) { ctx.fill(); ctx.strokeStyle = art ? 'rgba(255,232,180,.85)' : 'rgba(8,10,40,.7)'; ctx.lineWidth = art ? 2 : 3; ctx.stroke(); } else if (fs) { ctx.fill(); ctx.strokeStyle = 'rgba(120,45,0,.75)'; ctx.lineWidth = 2.5; ctx.stroke(); }
      const lab = st.lab ? st.lab(s) : ''; if (lab) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(R * .62, 0); ctx.fillStyle = art ? (near > .5 ? (fs ? '#7a3600' : '#fff6e2') : '#fff') : (near > .5 ? '#5a2400' : '#ffe08a'); if (art) { ctx.shadowColor = near > .5 ? (fs ? 'rgba(255,255,225,.95)' : 'rgba(168,84,10,.95)') : 'rgba(30,30,110,.7)'; ctx.shadowBlur = near > .5 ? 5 : 4; ctx.shadowOffsetY = 2; } ctx.font = `900 ${Math.round((art ? 32 : 28) + near * 8)}px "WBMont",system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (art) { ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = near > .5 ? 'rgba(168,84,10,.9)' : 'rgba(40,36,120,.85)'; ctx.strokeText(lab, 0, 2); } ctx.fillText(lab, 0, 2); ctx.restore(); }
    }
    if (!art) { for (let k = 0; k < 24; k++) { const a = k * 15 * D2R + extra, on = (k + Math.floor(t / 160)) % 2 === 0 || st.glow > 0; ctx.fillStyle = on ? '#fff3b0' : '#b98a2a'; ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = on ? 10 : 0; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R + 8), cy + Math.sin(a) * (R + 8), 4.2, 0, 7); ctx.fill(); }
    ctx.shadowBlur = 0;
    const hg = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, 30); hg.addColorStop(0, '#ffe08a'); hg.addColorStop(1, '#b8801f'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, 7); ctx.fill(); ctx.strokeStyle = '#6a4210'; ctx.lineWidth = 3; ctx.stroke(); }
    };
    if (sm > .03) { const K = 5; for (let i = 0; i < K; i++) { ctx.globalAlpha = 1 / (i + 1); body(spin + (i / (K - 1) - .5) * sm, 1); } ctx.globalAlpha = 1; body(spin, 2); }
    else { // wheel at rest: the face (art, wedges, labels with their text shadows) is drawn once into a cache and reused until something on it changes
      const dp = ctx0.getTransform ? ctx0.getTransform().a : 2, labs = []; for (let s = Math.floor(pos) - 5; s <= Math.floor(pos) + 6; s++) labs.push(st.lab ? st.lab(s) : '');
      const key = [pos.toFixed(4), spin.toFixed(4), fs ? 1 : 0, art ? WI.src : '', hlF, dp.toFixed(2), labs.join(',')].join('|');
      if (H._wcBadT && t - H._wcBadT > 300) { H._wcBadT = 0; H._wck = ''; } // the wheel picture did not land in the cache last time: try again
      if (!H._wc || H._wck !== key) { const c = H._wc || (H._wc = document.createElement('canvas')), W2 = Math.round(512 * dp), H2 = Math.round(220 * dp); if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; }
        const g = c.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, 512, 220); g.save(); g.translate(cx, cy); g.scale(1.1, 1.1); g.translate(-cx, -cy); ctx = g; body(spin); ctx = ctx0; g.restore(); H._wck = key;
        /* iPhone (Josh, Dec 10 7:28 PM): the wheel opened with only its numbers, the disc picture missing, and stayed that way while the wheel was still.
           Self-check: read one pixel on the disc's outer ring (always opaque in both wheel pictures); if it is empty, redraw in 300 ms until the picture shows */
        const okK = WI.src + '|' + W2; if (art && H._wcOk !== okK) { let a = 255; try { a = g.getImageData(Math.round((cx + 1.1 * R * Math.cos(.35)) * dp), Math.round((cy + 1.1 * R * Math.sin(.35)) * dp), 1, 1).data[3]; } catch (e) {}
          if (a < 20) { H._wcBadT = t; H._wcMiss = (H._wcMiss || 0) + 1; if (WI.decode) WI.decode().catch(() => {}); } else H._wcOk = okK; } }
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1 / 1.1, 1 / 1.1); ctx.translate(-cx, -cy); ctx.drawImage(H._wc, 0, 0, 512, 220); ctx.restore(); }
    // current multiplier: gold glow pulsing round the highlighted wedge and a light band sweeping across it
    if (hlF) { const s0 = Math.round(pos), a0 = H.dir * (s0 - pos) * seg, nr = Math.max(0, 1 - Math.abs(s0 - pos)); if (nr > .85 && art) { ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R - 17, a0 - seg / 2 + .02, a0 + seg / 2 - .02); ctx.arc(cx, cy, 34, a0 + seg / 2 - .02, a0 - seg / 2 + .02, true); ctx.closePath();
      ctx.shadowColor = fs ? '#ffe28a' : '#ffd24a'; ctx.shadowBlur = 14 + 8 * Math.sin(t / 260); ctx.strokeStyle = 'rgba(255,236,160,.95)'; ctx.lineWidth = 2; ctx.stroke(); ctx.shadowBlur = 0; ctx.clip(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,215,90,${.1 + .07 * Math.sin(t / 260)})`; ctx.fillRect(0, 0, 512, 240);
      const ph = (t % 2400) / 650; if (ph < 1) { ctx.translate(cx, cy); ctx.rotate(a0); const bx = 20 + ph * (R - 17 - 20 + 50), g3 = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0); g3.addColorStop(0, 'rgba(255,255,255,0)'); g3.addColorStop(.5, 'rgba(255,255,255,.75)'); g3.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g3; ctx.fillRect(bx - 16, -60, 32, 120); }
      ctx.restore(); } }
    const wig = st.glow > 0 ? Math.sin(t / 35) * 4 * st.glow : 0, px = cx + R - 4 + wig;
    ctx.shadowColor = st.glow > 0 ? '#ffb02a' : 'rgba(0,0,0,.5)'; ctx.shadowBlur = st.glow > 0 ? 18 : 6; { const pg = ctx.createLinearGradient(px - 30, cy - 20, px + 14, cy + 20); pg.addColorStop(0, '#ffc15a'); pg.addColorStop(1, '#f0872a'); ctx.fillStyle = pg; } ctx.strokeStyle = '#ffe2a8'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(px - 30, cy); ctx.lineTo(px + 14, cy - 20); ctx.lineTo(px + 14, cy + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---- character
  function limb(ctx, sx, sy, hx, hy, bend, col) { ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + hx) / 2 + bend, (sy + hy) / 2, hx, hy); ctx.stroke(); ctx.fillStyle = '#d99a67'; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 7); ctx.fill(); }
  function person(ctx, t) {
    const n = now(), cx = 352; let k = H.dur ? Math.min(1, (n - H.t0) / H.dur) : 1; if (k >= 1 && H.m !== 'idle') { H.m = 'idle'; }
    const m = H.m, bob = Math.sin(t / 520) * 2, talk = H.bubble && n - H.bt0 < H.bdur;
    const hopK = (n - H.hopT0) / 380, hop = hopK >= 0 && hopK < 1 ? Math.sin(hopK * Math.PI) * 14 : 0;
    // idle dancing: every few seconds he strings two random moves together (sway / arm pumps / disco point / shimmy / bounce)
    if (m !== 'idle' || !H.idleOk()) H.dance = null;
    else if (!H.dance && n > (H.nextDance || (H.nextDance = n + 5000))) { const all = ['sway', 'pump', 'disco', 'shimmy', 'bounce'], a = pick(all); let b = pick(all); while (b === a) b = pick(all); H.dance = { moves: [a, b], t0: n, end: n + 3200 + Math.random() * 2400 }; }
    if (H.dance && n > H.dance.end) { H.dance = null; H.nextDance = n + 3500 + Math.random() * 5500; }
    const dm = H.dance ? H.dance.moves[Math.floor((n - H.dance.t0) / 1000) % 2] : null;
    let jump = (m === 'celebrate' ? Math.abs(Math.sin(t / 150)) * 16 : hop), dx = 0, rot = 0;
    if (dm === 'sway') { dx = Math.sin(t / 230) * 8; rot = Math.sin(t / 230) * .06; }
    else if (dm === 'shimmy') { dx = Math.sin(t / 70) * 3.5; jump += Math.abs(Math.sin(t / 140)) * 3; }
    else if (dm === 'bounce') jump += Math.abs(Math.sin(t / 170)) * 9;
    else if (dm === 'disco') rot = Math.sin(t / 380) * -.05;
    if (n > H.blinkAt) { H.blink = n; H.blinkAt = n + 2200 + Math.random() * 2600; }
    const bl = n - H.blink < 140 ? .1 : 1;
    if (n > H.nextAmb) { H.nextAmb = n + 8000 + Math.random() * 9000; if (H.idleOk() && !H.bubble || (H.bubble && n - H.bt0 > H.bdur)) H.talk('amb'); }
    if (H.idleOk() && n - H.last > 14000) { set('wave', 1400); H.say('Pindutin ang SPIN!', 1800); }
    ctx.save(); ctx.translate(dx, -jump); ctx.translate(cx, 218); ctx.rotate(rot); ctx.translate(-cx, -218);
    const shirt = '#f2a81d', dark = '#c4800c', sy = 158 + bob;
    // arms behind body parts
    let lh = [cx - 68, 204], rh = [cx + 36, 132 + bob], lb = -8, rb = 14;
    if (m === 'cheer') { rh = [cx + 64, 132 - 62 * Math.sin(Math.PI * k) + bob]; rb = 8; }
    if (m === 'pull') { const e = Math.min(1, k * 2.2); lh = [cx - 58 - 44 * e, 118 + bob + 3 * Math.sin(t / 50)]; lb = -6; }
    if (m === 'toss') { lh = [cx - 102, 118 - 70 * Math.sin(Math.PI * Math.min(1, k * 1.5)) + bob]; lb = -12; }
    if (m === 'spin' || m === 'spinback') { // the host reaches out and pushes the wheel round himself
      const rest = [cx - 68, 204], A = m === 'spin' ? [cx - 166, 122] : [cx - 166, 172], B = m === 'spin' ? [cx - 164, 172] : [cx - 164, 80], lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      lh = k < .22 ? lp(rest, A, k / .22) : k < .52 ? lp(A, B, (k - .22) / .3) : lp(B, rest, (k - .52) / .48); lb = -14; }
    if (m === 'celebrate') { lh = [cx - 76 + Math.sin(t / 110) * 8, 64 + Math.sin(t / 90) * 6]; rh = [cx + 76 + Math.sin(t / 100) * 8, 58 + Math.sin(t / 85) * 6]; lb = -16; rb = 16; }
    if (dm === 'sway') lh = [cx - 70 + Math.sin(t / 230) * 10, 176 + Math.sin(t / 115) * 6];
    else if (dm === 'pump') { const ph = Math.sin(t / 190); lh = [cx - 70, 128 - 46 * Math.max(0, ph)]; rh = [cx + 40, 132 + bob - 40 * Math.max(0, -ph)]; }
    else if (dm === 'disco') { const a = (Math.sin(t / 380) + 1) / 2; lh = [cx - 70 + 18 * a, 200 - 156 * a]; rh = [cx + 60 - 20 * a, 60 + 74 * a]; lb = -14; }
    else if (dm === 'shimmy') lh = [cx - 70 + Math.sin(t / 70) * 6, 150];
    else if (dm === 'bounce') lh = [cx - 72, 168 - 20 * Math.abs(Math.sin(t / 170))];
    if (m === 'wave') { lh = [cx - 80 + Math.sin(t / 85) * 14, 96]; lb = -22; }
    limb(ctx, cx - 54, sy + 6, lh[0], lh[1], lb, shirt); limb(ctx, cx + 54, sy + 6, rh[0], rh[1], rb, shirt);
    // microphone in the right hand
    ctx.strokeStyle = '#222'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(rh[0], rh[1]); ctx.lineTo(rh[0] - 6, rh[1] - 22); ctx.stroke(); ctx.fillStyle = '#c8ccd6'; ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rh[0] - 7, rh[1] - 28, 8, 0, 7); ctx.fill(); ctx.stroke();
    // torso, collar, neck
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.moveTo(cx - 62, 218); ctx.lineTo(cx - 58, sy + 4); ctx.quadraticCurveTo(cx, sy - 14, cx + 58, sy + 4); ctx.lineTo(cx + 62, 218); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c98a5a'; ctx.fillRect(cx - 11, sy - 22, 22, 26);
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(cx - 24, sy - 8); ctx.lineTo(cx, sy + 22); ctx.lineTo(cx + 24, sy - 8); ctx.lineTo(cx + 14, sy - 12); ctx.lineTo(cx, sy + 4); ctx.lineTo(cx - 14, sy - 12); ctx.closePath(); ctx.fill();
    // head
    const hy = 98 + bob;
    ctx.fillStyle = '#d99a67'; ctx.beginPath(); ctx.ellipse(cx - 36, hy + 2, 6, 9, 0, 0, 7); ctx.ellipse(cx + 36, hy + 2, 6, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, hy, 36, 41, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#16100e'; ctx.beginPath(); ctx.moveTo(cx - 38, hy - 6); ctx.quadraticCurveTo(cx - 40, hy - 52, cx + 4, hy - 50); ctx.quadraticCurveTo(cx + 42, hy - 48, cx + 38, hy - 6); ctx.quadraticCurveTo(cx + 30, hy - 26, cx + 6, hy - 30); ctx.quadraticCurveTo(cx - 22, hy - 30, cx - 38, hy - 6); ctx.fill();
    const lx = Math.max(-1, Math.min(1, (H.look.x - cx) / 90)) * 3.2, ly = Math.max(-1, Math.min(1, (H.look.y - hy) / 90)) * 2.4;
    for (const ex of [-14, 14]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx + ex, hy - 2, 7.5, 8.5 * bl, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.ellipse(cx + ex + lx, hy - 2 + ly, 3.6, 4.4 * bl, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#16100e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + ex - 9, hy - 16 - (m === 'celebrate' ? 3 : 0)); ctx.lineTo(cx + ex + 9, hy - 16 - (m === 'celebrate' ? 3 : 0)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,120,110,.35)'; ctx.beginPath(); ctx.ellipse(cx - 24, hy + 14, 7, 4, 0, 0, 7); ctx.ellipse(cx + 24, hy + 14, 7, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c98a5a'; ctx.beginPath(); ctx.ellipse(cx, hy + 8, 3.5, 4, 0, 0, 7); ctx.fill();
    const open = (m === 'celebrate' || m === 'wave' || talk) ? .45 + .4 * Math.abs(Math.sin(t / 90)) : (m === 'cheer' ? .5 : 0);
    if (open > 0) { ctx.fillStyle = '#5a1418'; ctx.beginPath(); ctx.ellipse(cx, hy + 24, 12, 4 + 9 * open, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e8566a'; ctx.beginPath(); ctx.ellipse(cx, hy + 24 + 3 + 5 * open, 7, 3.5 * open + 1, 0, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#7a3a22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, hy + 18, 11, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
    ctx.restore();
  }
  function bubble(ctx) {
    const n = now(); if (!H.bubble || n - H.bt0 > H.bdur) return; const a = Math.min(1, (n - H.bt0) / 150, (H.bdur - (n - H.bt0)) / 200);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = '800 15px system-ui,sans-serif'; const w = ctx.measureText(H.bubble).width + 28, x = 508 - w, y = 10;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a2a6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, 30, 14) : ctx.rect(x, y, w, 30); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 6, y + 29); ctx.lineTo(x - 6, y + 42); ctx.lineTo(x + 26, y + 29); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.fillStyle = '#2a1850'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(H.bubble, x + w / 2, y + 16); ctx.restore();
  }
  let cfT = 0;
  function confetti(ctx) { const n = performance.now(); const dt = Math.min(2, (n - (cfT || n)) / 16.7) * .5; cfT = n; for (let i = H.conf.length - 1; i >= 0; i--) { const c = H.conf[i]; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += .22 * dt; c.vx *= Math.pow(.99, dt); c.life -= dt; if (c.life <= 0 || c.y > 216) { H.conf.splice(i, 1); continue; } ctx.fillStyle = c.c; ctx.fillRect(c.x, c.y, 6, 4); } }

  // ---- video host (AI-generated green-screen clips, keyed live in a canvas). Falls back to the code-drawn host if a clip is missing or the canvas is tainted.
  const V = H.v = { blank: 0, ok: false, err: false, clips: {}, cur: 'idle', iseg: 0, x0: 150, y0: -26, w: 242, h: 324, lastT: -1, lastEl: null };
  const IDX = ['idle', 'idle-dance', 'idle-kiss', 'idle-dscat']; // segment order inside idle-all.mp4
  H.videoOn = () => V.ok && !V.err;
  // autoplay can be refused before the first tap (iframes, strict browsers): keep the video host and start the loop on the first gesture instead of dropping to the code-drawn host
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (V.ok && V.ic && V.cur === 'idle' && V.ic.paused) { V.ic.play().then(() => { V.wait = false; }).catch(() => {}); } }, true));
  // iOS Safari: play every clip once inside the first tap so later scripted plays are allowed and frames can be read into the canvas
  (function unlock() { let done = false; const go = () => { if (done) return; done = true; Object.keys(V.clips).forEach(k => { const v = V.clips[k]; if (v === V.ic) return; const p = v.play(); if (p && p.then) p.then(() => { if (v !== V.ic && V.clips[V.cur] !== v) { v.pause(); v.currentTime = 0; } }).catch(() => {}); }); };
    ['touchend', 'pointerup', 'click'].forEach(ev => document.addEventListener(ev, go, { once: true, capture: true })); })();
  (function initVideo() {
    let n = 0; V.cv = document.createElement('canvas'); V.cv.width = 384; V.cv.height = 512; V.cx = V.cv.getContext('2d', { willReadFrequently: true });
    for (const k of ['idle', 'bonus', 'congrats', 'spin']) { const v = document.createElement('video'); WBV.set(v, 'assets/host/' + (k === 'idle' ? 'idle-all' : k) + '.mp4'); v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.preload = 'auto'; v.loop = false;
      v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;z-index:-1;pointer-events:none'; document.body.appendChild(v);
      ['loadeddata', 'loadedmetadata'].forEach(ev => v.addEventListener(ev, () => { V.rd = V.rd || {}; V.rd[k] = 1; if (!V.ok && V.rd.idle && V.rd.bonus && V.rd.congrats) { V.ok = true; V.ic = V.clips.idle; V.ic.play().catch(() => { V.wait = true; }); } })); v.addEventListener('error', () => { if (!v._retry) { v._retry = 1; setTimeout(() => v.load(), 400); } else V.err = true; }); V.clips[k] = v; if (k === 'idle') { v.addEventListener('ended', () => { if (V.cur === 'idle' && V.ic === v) H.nextIdle(); }); IDX.forEach(n => { V.clips[n] = v; }); } }
  })();
  // idle family: rotate the idle loop with the dance / flying-kiss variants; free spins use the scatter dance
  V.seq = 0; const IDL = ['idle', 'idle', 'idle-dance', 'idle', 'idle-kiss'], IDF = ['idle-dscat', 'idle', 'idle-dscat', 'idle-dance'];
  // all four idle loops live in one video (idle-all.mp4: idle | dance | kiss | scatter dance, 73 frames each, keyframe at each start): fewer videos held in memory on phones
  const ISEG = 73 / 24;
  H.nextIdle = () => { const L = document.body.classList.contains('fs') ? IDF : IDL; const k = L[V.seq++ % L.length], c = V.clips.idle; if (!c) return; if (V.ic && V.ic !== c) V.ic.pause(); V.ic = c; V.iseg = Math.max(0, IDX.indexOf(k)); try { c.currentTime = V.iseg * ISEG; } catch (e) {} c.playbackRate = 1; c.play().catch(() => {}); };
  // play an action clip (bonus / congrats) once, then return to the idle loop. force = interrupt a clip that is already playing
  H.play = (name, rate, force) => { if (!H.videoOn() || (V.cur !== 'idle' && !force)) return false; if (V.cur !== 'idle') V.clips[V.cur].pause(); V.ic.pause();
    const c = V.clips[name]; c.currentTime = 0; c.playbackRate = rate || 1; c.onended = () => { V.cur = 'idle'; H.nextIdle(); }; V.cur = name; c.play().catch(() => { V.err = true; }); H.last = now(); return true; };
  // where the paper (multiplier chip) is in the bonus clip, in stage coordinates; positions per video frame were measured from the clip (24 fps)
  const PP = [[21, .02, .53], [23, .1, .53], [25, .22, .53], [27, .405, .53], [29, .487, .53], [31, .495, .53], [54, .495, .525], [56, .497, .62], [58, .497, .76], [60, .497, .9]]; // paper centre per frame (24 fps), measured from the bonus clip: slides in from her left (frame 21), is held up to camera, lowered out of view after frame 54
  H.paper = (wheelPt) => { if (V.cur !== 'bonus') return { done: true };
    const f = V.clips.bonus.currentTime * 24, P = (fx, fy) => [V.x0 + fx * V.w, Math.max(26, V.y0 + fy * V.h)];
    if (f >= 60) { const q = P(.497, .9); return { done: true, x: q[0], y: q[1], s: 1.05 }; } // she pulls the paper down; the card goes with it and then merges into the win amount
    if (f < 21) { const [ex, ey] = P(.02, .53); return { x: ex, y: ey, s: 1.05, hide: 1 }; } // her hand is still reaching behind the wheel: no card yet
    let i = 0; while (i < PP.length - 2 && PP[i + 1][0] < f) i++; const A = PP[i], B = PP[i + 1], u = Math.max(0, Math.min(1, (f - A[0]) / (B[0] - A[0]))), [x, y] = P(A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u); return { x, y, s: 1.05 }; };
  function videoHost(ctx, t) { const _h0 = performance.now(); videoHost0(ctx, t); WB._hostMs = (WB._hostMs || 0) * .95 + (performance.now() - _h0) * .05; }
  function videoHost0(ctx, t) {
    const n = now(), el = V.cur === 'idle' ? V.ic : V.clips[V.cur];
    if (V.cur === 'idle' && el && el === V.clips.idle && !el.seeking && el.currentTime >= (V.iseg + 1) * ISEG - .03) H.nextIdle(); // end of this idle segment: pick the next loop
    if (H.m !== 'idle' && H.dur && n - H.t0 > H.dur) H.m = 'idle';
    if (n > H.nextAmb) { H.nextAmb = n + 8000 + Math.random() * 9000; if (H.idleOk() && (!H.bubble || n - H.bt0 > H.bdur)) H.talk('amb'); }
    if (H.idleOk() && n - H.last > 14000) { H.last = n; H.say('Pindutin ang SPIN!', 1800); }
    // upload a video frame to the GPU only when the clip has a NEW frame (perf analysis, Dec 10: the 24 fps clip was uploaded 60 times a second).
    // requestVideoFrameCallback marks new frames where supported; a 120 ms safety net keeps her moving if a browser never calls it back
    if (el.requestVideoFrameCallback && !el._rv) { el._rv = 1; el._nf = 1; const cb = () => { el._nf = 1; try { el.requestVideoFrameCallback(cb); } catch (e) {} }; try { el.requestVideoFrameCallback(cb); } catch (e) { el._rv = 0; } }
    const fresh = el._rv ? (el._nf || (n - (V._upT || 0) > 120 && el.currentTime !== V.lastT)) : el.currentTime !== V.lastT;
    if (el.readyState >= 2 && (el !== V.lastEl || fresh)) { V.lastEl = el; V.lastT = el.currentTime; el._nf = 0; V._upT = n;
      if (V.gk && V.gk.lost && !V.gk.bad && (V.gkRe | 0) < 3) { V.gkRe = (V.gkRe | 0) + 1; V.gk.cv.remove(); V.gk = undefined; } // context lost later (iOS under memory pressure): rebuild it, the per-pixel CPU key is much slower
      if (V.gk === undefined) V.gk = WB.lite === 2 ? null : WB.glKey(384, 512); // GPU key everywhere (iPhone too); glKey checks its first frames and the CPU key below takes over if the GPU gives empty frames
      if (V.gk && !V.gk.lost && V.gk.draw(el, 0, V.cur === 'spin' ? .087 : 0)) { V.gpu = true; } // the keyed frame stays in the WebGL canvas, which is shown in its own layer (no copy back into the game canvas)
      else try { const c = V.cx; c.drawImage(el, 0, 0, 384, 512); const img = c.getImageData(0, 0, 384, 512), d = img.data;
        for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], m = r > b ? r : b, gd = g - m; if (gd > 62) d[i + 3] = 0; else if (gd > 24) d[i + 3] = (62 - gd) / 38 * 255; if (gd > 0) d[i + 1] = m + (gd < 6 ? gd : 6); }
        { let op = 0; for (let j = 3; j < d.length; j += 4 * 997) if (d[j] > 200) { op = 1; break; } if (op) V.blank = 0; else if (++V.blank > 90) V.err = true; } // frames came out empty (some mobile browsers): fall back to the code-drawn host
        c.putImageData(img, 0, 0); if (V.cur === 'spin') c.clearRect(0, 0, 33, 512); } catch (e) { V.err = true; } }
    const gl = !!(V.gpu && V.gk && !V.gk.lost); H.useLayer(gl);
    if (!gl && ctx) ctx.drawImage(V.cv, V.x0, V.y0, V.w, V.h); // CPU key fallback: drawn into the game canvas as before
  }
  // host layer: [game canvas: backdrop] < [WebGL canvas: keyed host video] < [front canvas: wheel + confetti], clipped to the 512x220 plate
  H.tickLayer = t => { if (H._lon && H.videoOn()) videoHost(null, t); }; // host only (game frozen under a win overlay)
  H.useLayer = on => { const cv = document.getElementById('cv');
    if (on && !H.layer && cv) { const d = document.createElement('div'); d.id = 'hostL'; d.style.cssText = 'position:absolute;left:0;top:0;width:512px;height:220px;overflow:hidden;pointer-events:none'; cv.after(d);
      const f = document.createElement('canvas'); f.style.cssText = 'position:absolute;left:0;top:0;width:512px;height:220px'; d.appendChild(f); H.layer = d; H.front = f; H.fx = f.getContext('2d'); }
    if (!H.layer) return; if (on && V.gk && V.gk.cv.parentNode !== H.layer) { V.gk.cv.style.cssText = `position:absolute;left:${V.x0}px;top:${V.y0}px;width:${V.w}px;height:${V.h}px`; H.layer.insertBefore(V.gk.cv, H.front); }
    if (H._lon !== on) { H._lon = on; H.layer.style.display = on ? 'block' : 'none'; } };
  WB.skin.plate.draw = function (ctx, st, t) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 512, 220); ctx.clip();
    { // stage lights (beams, follow-spots, arch bulbs, sparkles) are the single biggest drawing cost (perf analysis, Dec 10): they are drawn into a
      // cached layer at full sharpness and refreshed 20 times a second (7 in lite mode) instead of every frame; the motion is slow, so it looks the same
      const dp = Math.max(1, (ctx.getTransform ? ctx.getTransform().a : 2)), bw = Math.round(512 * dp), bh = Math.round(220 * dp);
      if (!H._bd || H._bd.width !== bw || H._bd.height !== bh) { H._bd = H._bd || document.createElement('canvas'); H._bd.width = bw; H._bd.height = bh; H._bdT = -1e9; H._bdFs = null; }
      const party = H.m === 'celebrate', iv = WB.lite ? 140 : 50;
      H._bdN = (H._bdN | 0) + 1; // on a slow phone (frames over 50 ms) refresh at most every 2nd frame, so the cache still saves work there
      if ((t - H._bdT >= iv && H._bdN >= 2) || t - H._bdT >= 400 || H._bdFs !== !!st.fs || H._bdP !== party || t < H._bdT) { H._bdT = t; H._bdN = 0; H._bdFs = !!st.fs; H._bdP = party; const bc = H._bd.getContext('2d'); bc.setTransform(dp, 0, 0, dp, 0, 0); bc.clearRect(0, 0, 512, 220); backdrop(bc, st, t); }
      ctx.drawImage(H._bd, 0, 0, 512, 220);
    }
    if (H.videoOn()) videoHost(ctx, t); else { person(ctx, t); H.useLayer(false); }
    if (H._lon) { // host is on her own layer: wheel + confetti go on the front canvas above her
      const f = H.front, cv = document.getElementById('cv'), dp = cv.width / 512, fw = Math.round(512 * dp), fh = Math.round(220 * dp); if (f.width !== fw || f.height !== fh) { f.width = fw; f.height = fh; }
      const fx = H.fx; fx.setTransform(dp, 0, 0, dp, 0, 0); fx.clearRect(0, 0, 512, 220); wheel(fx, st, t); confetti(fx);
    } else { wheel(ctx, st, t); confetti(ctx); } /* speech bubble removed for now */
    ctx.restore();
  };
})(window);
