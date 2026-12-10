// Big / Mega / Super Mega Win celebration (self-contained module; load after screens.js and host.js).
// Replaces WB.screens.winOverlay. Everything is drawn in code except the host dance clips.
// Reference timing (Josh's recording, read from 2 fps stills): overlay starts as BIG and the title upgrades in place when the
// counted amount passes the next threshold; each tier segment runs ~3.5s; final amount holds ~1s, then it closes.
// Host clips: assets/host/dance-big.mp4, dance-mega.mp4, dance-super.mp4 (green screen, keyed live). Falls back to congrats.mp4.
(function (g) {
  const WB = g.WB = g.WB || {};
  const css = `
#wfx{position:absolute;inset:0;z-index:16;overflow:hidden;display:none;font-family:system-ui,Segoe UI,Roboto,sans-serif;cursor:pointer}
#wfx .bg{position:absolute;inset:0;transition:background .5s}
#wfx .rays{position:absolute;left:50%;top:44%;width:1500px;height:1500px;margin:-750px 0 0 -750px;border-radius:50%;opacity:.55;
  background:repeating-conic-gradient(var(--ray) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(closest-side,#000 15%,transparent 72%);mask:radial-gradient(closest-side,#000 15%,transparent 72%);animation:wfxspin 14s linear infinite}
html.norays #wfx .rays{display:none!important}
#wfx canvas.rays{background:none!important;-webkit-mask:none!important;mask:none!important;border-radius:0} /* rays are painted once per tier into a 1024px canvas that spins (the live conic gradient + mask cost too much on iPhone) */
#wfx .rays.r2{animation-direction:reverse;animation-duration:22s;opacity:0}
#wfx.t1 .rays.r2,#wfx.t2 .rays.r2{opacity:.35}
#wfx.t2 .rays{animation-duration:7s;filter:hue-rotate(0deg);animation:wfxspin 7s linear infinite,wfxhue 2.4s linear infinite}
html.wbv #wfx.t2 .rays{filter:none;animation:wfxspin 7s linear infinite}
html.wbv #wfx.t2 .rays.r2{opacity:.5;animation:wfxspin 11s linear infinite reverse;background:repeating-conic-gradient(rgba(255,110,110,.6) 0 7deg,transparent 7deg 18deg,rgba(110,210,255,.6) 18deg 25deg,transparent 25deg 36deg,rgba(150,255,120,.6) 36deg 43deg,transparent 43deg 54deg)}
#wfx .glow{position:absolute;left:50%;top:44%;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(var(--glow),transparent 65%);animation:wfxpulse 1.1s ease-in-out infinite}
#wfx canvas{position:absolute;left:0;top:0}
#wfx .host{left:0;top:0;width:512px;height:906px}
#wfx .host.pop{animation:wfxpop .5s cubic-bezier(.2,1.5,.4,1)}
#wfx.art .ttl,#wfx.art .plq .in::after{display:none}#wfx.art .plq{background:none;box-shadow:none;padding:0;height:80px;margin-top:-40px}#wfx.art .plq .in{background:none;box-shadow:none}#wfx.art .bx{display:none}#wfx.art .bg{background:rgba(6,2,14,.62)!important}#wfx.art .rays{opacity:.28}
#wfx .ttl{position:absolute;left:0;right:0;top:46px;text-align:center;font-weight:900;font-size:78px;line-height:76px;letter-spacing:1px;font-style:italic;
  color:var(--t1);-webkit-text-stroke:5px var(--tst);paint-order:stroke fill;text-shadow:0 3px 0 var(--t2),0 7px 0 var(--tsh),0 0 30px var(--glow)}
#wfx .ttl span{display:inline-block}
#wfx .ttl.pop{animation:wfxpop .55s cubic-bezier(.2,1.6,.4,1)}
#wfx .plq{position:absolute;left:28px;right:28px;top:590px;height:104px;border-radius:22px;padding:5px;
  background:linear-gradient(180deg,#fff6c8,#f2b632 40%,#a8620e 100%);box-shadow:0 0 34px var(--glow),0 10px 0 rgba(0,0,0,.35)}
#wfx .plq .in{height:100%;border-radius:18px;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,var(--p1),var(--p2));box-shadow:inset 0 3px 0 rgba(255,255,255,.35),inset 0 -6px 12px rgba(0,0,0,.35);position:relative;overflow:hidden}
#wfx .plq .in::after{content:"";position:absolute;top:0;bottom:0;width:70px;left:-90px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);animation:wfxshine 2.2s ease-in-out infinite}
#wfx .num{font-size:66px;font-weight:900;color:#ffe9a0;-webkit-text-stroke:3px #6a3206;paint-order:stroke fill;text-shadow:0 4px 0 #5a2a04;font-variant-numeric:tabular-nums;letter-spacing:1px}
#wfx .num.tick{animation:wfxtick .12s}
#wfx .bx{position:absolute;left:0;right:0;top:704px;text-align:center;font-size:20px;font-weight:800;color:#fff3c8;text-shadow:0 2px 0 rgba(0,0,0,.5)}
#wfx .tap{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:15px;color:rgba(255,255,255,.75);animation:wfxblink 1.2s infinite}
#wfx .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
#wfx .flash.go{animation:wfxflash .5s ease-out}
#wfx .flash.soft{animation:wfxflash2 .35s ease-out}
#wfx.shake1{animation:wfxshake .45s}
#wfx.shake2{animation:wfxshake .3s 4}
#wfx.t0{--ray:rgba(255,236,120,.55);--glow:rgba(120,255,140,.75);--t1:#9dff6a;--t2:#1fb84a;--tst:#0c4a1e;--tsh:#06280f;--p1:#2fc15a;--p2:#0b6b2a}
#wfx.t0 .bg{background:radial-gradient(circle at 50% 44%,#7ff09a 0%,#178a3e 38%,#06301a 75%,#020d07 100%)}
#wfx.t1{--ray:rgba(255,190,250,.6);--glow:rgba(255,90,220,.85);--t1:#ff8af0;--t2:#c41fb4;--tst:#4a0848;--tsh:#2a0428;--p1:#d22cc4;--p2:#6a0b78}
#wfx.t1 .bg{background:radial-gradient(circle at 50% 44%,#ffb0f4 0%,#c1269f 36%,#4a0a5a 74%,#14021c 100%)}
#wfx.t2{--ray:rgba(255,230,90,.75);--glow:rgba(255,200,40,.95);--t1:#fff07a;--t2:#ff7a10;--tst:#6a1004;--tsh:#3a0802;--p1:#ff5a1a;--p2:#9a0e10}
#wfx.t2 .bg{background:radial-gradient(circle at 50% 44%,#fff6b0 0%,#ffb21c 26%,#e2301a 52%,#5a0414 80%,#1a0206 100%)}
#wfx.t2 .ttl{font-size:66px;line-height:64px;top:30px}
@keyframes wfxspin{to{transform:rotate(360deg)}}
@keyframes wfxhue{to{filter:hue-rotate(360deg)}}
@keyframes wfxpulse{50%{transform:scale(1.12);opacity:.8}}
@keyframes wfxpop{0%{transform:scale(.2) rotate(-8deg);opacity:0}60%{transform:scale(1.18) rotate(2deg);opacity:1}100%{transform:scale(1)}}
@keyframes wfxtick{50%{transform:scale(1.06)}}
@keyframes wfxshine{0%{left:-90px}60%,100%{left:110%}}
@keyframes wfxblink{50%{opacity:.3}}
@keyframes wfxflash{0%{opacity:.85}100%{opacity:0}}
@keyframes wfxflash2{0%{opacity:.22}100%{opacity:0}}
@keyframes wfxshake{0%,100%{transform:translate(0,0)}20%{transform:translate(-9px,5px)}40%{transform:translate(8px,-6px)}60%{transform:translate(-6px,-4px)}80%{transform:translate(5px,6px)}}
@keyframes wfxscin{0%{transform:scale(.2);opacity:0}55%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes wfxscout{0%{transform:scale(1);opacity:1}100%{transform:scale(.2);opacity:0}}
@keyframes wfxgrow{from{transform:scale(1)}to{transform:scale(1.12)}}
#wfx.st-in .host,#wfx.st-in .plq,#wfx.st-in .bx{animation:wfxscin .5s cubic-bezier(.25,1.2,.4,1) both,wfxgrow 6s .5s ease-out forwards}
#wfx.st-out .host,#wfx.st-out .plq,#wfx.st-out .bx{animation:wfxscout .32s cubic-bezier(.5,0,.9,.6) both}
@keyframes wfxin{from{opacity:0;transform:scale(1.15)}to{opacity:1;transform:none}}`;

  const W = 512, H = 906, CX = 256, CY = 430;
  // per-tier intensity: emission per second, speed, fireworks
  const TIER = [
    // clip: window art loop on a flat key colour (k: 'm' magenta, 'g' green); py: plaque centre as a fraction of screen height
    { title: 'BIG<br>WIN', money: 0, coins: 0, conf: 0, spd: 1, fw: 0, clip: 'win-big', k: 'm', py: .715 },
    { title: 'MEGA<br>WIN', money: 0, coins: 0, conf: 0, spd: 1.25, fw: 0, clip: 'win-mega', k: 'g', py: .687 },
    { title: 'SUPER<br>MEGA WIN', money: 0, coins: 0, conf: 0, spd: 1.5, fw: 0, clip: 'win-super', k: 'g', py: .708 }
  ];
  if (/[?&]norays=1/.test(location.search) || (function(k){try{return !!localStorage[k]}catch(e){return false}})('wb_norays')) document.documentElement.classList.add('norays'); const NOKEY = /[?&]nokey=1/.test(location.search) || (function(k){try{return !!localStorage[k]}catch(e){return false}})('wb_nokey'); WB._wfxGK = () => wGK; let lastTier = 0, wGKre = 0, wGK, hcv0, root, pcv, pcx, fcx, bcx, hcv, hcx, parts = [], tier = 0, raf = 0, last = 0, acc = [0, 0, 0], fwAcc = 0, running = false;
  const clips = {};
  const rnd = (a, b) => a + Math.random() * (b - a);

  function build() {
    if (root) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'wfx';
    root.innerHTML = `<div class="bg"></div><canvas class="rays" width="1024" height="1024"></canvas><canvas class="rays r2" width="1024" height="1024"></canvas><div class="glow"></div>
      <canvas class="back" width="${W}" height="${H}"></canvas><canvas class="host" width="384" height="680"></canvas><canvas class="parts" width="${W}" height="${H}"></canvas>
      <div class="ttl"><span></span></div><div class="plq"><div class="in"><div class="num">0.00</div></div></div><div class="bx"></div><div class="tap" style="display:none"></div><div class="flash"></div>`;
    (document.getElementById('stage') || document.body).appendChild(root);
    pcv = root.querySelector('.parts'); fcx = pcv.getContext('2d'); bcx = root.querySelector('.back').getContext('2d'); pcx = fcx;
    hcv = hcv0 = root.querySelector('.host'); hcx = hcv.getContext('2d');
    // iPhone/Safari decode only a few videos at once: there one player is shared by all three tiers and its source is swapped per tier (blobs are already in memory)
    // iPhone/Safari: one continuous clip (Big | Mega | Super back to back, 5.17 s each, keyframe at each start) in one player,
    // so a tier change never swaps or reloads a video; it just keeps playing (or seeks to the tier start in turbo)
    // a second copy pre-sped to the Big->Mega->Super chain speed (x1.82) plays at rate 1, so the phone never decodes faster than normal
    if (WBV.on) { iosV = mkVid('win-all'); iosF = mkVid('win-all-f'); TIER.forEach((t, i) => { clips[t.clip] = iosV; const im = new Image(); im.src = 'assets/win/' + t.clip + '.webp'; iosV['_st' + i] = iosF['_st' + i] = im; }); iosV.loop = iosF.loop = false; }
    else for (const t of TIER) clips[t.clip] = mkVid(t.clip);
  }
  function mkVid(name) {
    const v = document.createElement('video'); v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.loop = true; v.preload = 'auto'; /* the next tier's clip is already loaded when the current one ends */
    v.onerror = () => { if (!v.src || (v.error && v.error.code === 1)) return; if (!v._rt) { v._rt = 1; WBV.set(v, 'assets/win/' + (v._cur || name) + '.mp4'); return; } v.dataset.bad = 1; }; // one retry before the still image
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1'; document.body.appendChild(v); // attached, so iOS keeps decoding frames
    WBV.set(v, 'assets/win/' + name + '.mp4');
    if (!/^win-all/.test(name)) { const im = new Image(); im.src = 'assets/win/' + name + '.webp'; v._still = v._still0 = im; } // fallback still until the loop exists (the combined iPhone clips use the per-tier stills _st0.._st2 instead)
    return v;
  }
  const SEG = 124 / 24; let curSEG = SEG, iosV = null, iosF = null; // one tier segment of win-all.mp4 (win-all-f.mp4: SEG x .55)
  WB._wfxVid = () => vid; // for tests
  function mkStill(name) { WBV.get('assets/win/' + name + '.mp4'); const im = new Image(); im.src = 'assets/win/' + name + '.webp'; return { _still: im }; }
  let vid = null;
  function setClip(i) { const v = clips[TIER[i].clip]; [hcv0, wGK && wGK.cv].forEach(c => { if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }); if (vid && vid !== v) vid.pause();
    v._upT = performance.now(); // grace period for the stall check in drawHost
    if (WBV.on) { v._still = v['_st' + i]; v._drawn = -2; const st = i * curSEG; if (vid !== v || Math.abs(v.currentTime - st) > .3) { try { v.currentTime = st; } catch (e) {} } } else { try { v.currentTime = 0; } catch (e) {} }
    vid = v; v.playbackRate = WBV.on ? 1 : (WB._fxRate || 1); const p = v.play(); if (p && p.catch) p.catch(() => {}); }

  // ---- particles: peso bills, coins, confetti, firework sparks ----
  function emit(kind, n, sp) {
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI, 0) + rnd(-.5, .5), v = rnd(5, 13) * sp * (kind === 'conf' ? .8 : 1);
      parts.push({ k: kind, x: CX + rnd(-20, 20), y: CY + rnd(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - rnd(1, 4), r: rnd(0, 6.28), vr: rnd(-.25, .25),
        s: kind === 'bill' ? rnd(.9, 1.35) : kind === 'coin' ? rnd(.8, 1.3) : rnd(.6, 1.2), flip: rnd(0, 6.28), vf: rnd(.1, .3),
        front: Math.random() < .18, v: (Math.random() * 64) | 0, c: kind === 'conf' ? `hsl(${rnd(0, 360) | 0},95%,60%)` : (Math.random() < .25 ? 1 : 0), life: 1 });
    }
  }
  function firework() {
    const x = rnd(60, W - 60), y = rnd(80, 380), hue = rnd(0, 360) | 0, n = 46;
    for (let i = 0; i < n; i++) { const a = i / n * 6.28, v = rnd(3, 6.5); parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: `hsl(${hue + rnd(-20, 20) | 0},100%,65%)`, life: 1, s: 1 }); }
    const f = root.querySelector('.flash'); f.classList.remove('go', 'soft'); void f.offsetWidth; if (Math.random() < .3) f.classList.add('soft');
  }
  // Pixar-style sprites cut from the approved sheet (assets/win/fx); code-drawn shapes stay as fallback
  const SP = {}; ['coin0','coin1','coin2','coin3','bill0','bill1','bill2','bills','conf_red','conf_ribbon','conf_star','conf_green','sparkle','streamer'].forEach(n => { const im = new Image(); im.src = 'assets/win/fx/' + n + '.webp'; SP[n] = im; });
  const ok = im => im && im.complete && im.naturalWidth;
  const CONF = ['conf_red', 'conf_green', 'conf_star', 'conf_ribbon', 'streamer', 'sparkle', 'conf_red', 'conf_green'];
  function sprite(im, p, w, sx, sy) { const h = w * im.naturalHeight / im.naturalWidth; pcx.save(); pcx.translate(p.x, p.y); pcx.rotate(p.r || 0); pcx.scale(sx, sy); pcx.drawImage(im, -w / 2, -h / 2, w, h); pcx.restore(); }
  function drawBill(p) {
    const im = SP[p.c ? 'bills' : ['bill0', 'bill1', 'bill2'][(p.v || 0) % 3]]; if (ok(im)) { sprite(im, p, (p.c ? 62 : 54) * p.s, 1, Math.cos(p.flip) * .6 + .4 * Math.sign(Math.cos(p.flip) || 1)); return; }
    const c = pcx, w = 46 * p.s, h = 22 * p.s, sy = Math.cos(p.flip);
    c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, sy);
    c.fillStyle = p.c ? '#4a7fd8' : '#3aa65a'; c.fillRect(-w / 2, -h / 2, w, h);
    c.fillStyle = p.c ? '#9cc0ff' : '#9fe0a8'; c.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    c.fillStyle = p.c ? '#2a4f9a' : '#1d6a35'; c.beginPath(); c.arc(0, 0, h * .32, 0, 6.28); c.fill();
    c.fillStyle = '#fff'; c.font = `900 ${h * .45 | 0}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₱', 0, 1);
    c.restore();
  }
  function drawCoin(p) {
    const ph = ((p.flip % 6.283) + 6.283) % 6.283, fr = ph < 1.2 ? 'coin0' : ph < 2.2 ? 'coin1' : ph < 3.0 ? 'coin2' : ph < 4.4 ? 'coin3' : ph < 5.2 ? 'coin2' : 'coin1';
    if (ok(SP[fr])) { const sv = { r: 0, x: p.x, y: p.y }; sprite(SP[fr], sv, 30 * p.s, 1, 1); return; }
    const c = pcx, r = 13 * p.s, sx = Math.abs(Math.cos(p.flip)) * .9 + .1;
    c.save(); c.translate(p.x, p.y); c.scale(sx, 1);
    c.fillStyle = '#a8620e'; c.beginPath(); c.arc(0, 1.5, r, 0, 6.28); c.fill();
    const gr = c.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r); gr.addColorStop(0, '#fff6b0'); gr.addColorStop(.5, '#ffd23a'); gr.addColorStop(1, '#d48a10');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, 6.28); c.fill();
    c.strokeStyle = '#b8700e'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * .7, 0, 6.28); c.stroke();
    if (sx > .5) { c.fillStyle = '#9a5a08'; c.font = `900 ${r * 1.1 | 0}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₱', 0, 1); }
    c.restore();
  }
  function step(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const k = dt * 60, T = TIER[tier];
    // continuous burst from the centre
    acc[0] += T.money * dt; acc[1] += T.coins * dt; acc[2] += T.conf * dt;
    if (acc[0] >= 1) { emit('bill', acc[0] | 0, T.spd); acc[0] %= 1; }
    if (acc[1] >= 1) { emit('coin', acc[1] | 0, T.spd); acc[1] %= 1; }
    if (acc[2] >= 1) { emit('conf', acc[2] | 0, T.spd); acc[2] %= 1; }
    if (T.fw) { fwAcc += T.fw * dt; if (fwAcc >= 1) { fwAcc = 0; firework(); } }
    fcx.clearRect(0, 0, W, H); bcx.clearRect(0, 0, W, H); pcx = bcx;
    const keep = [];
    for (const p of parts) {
      if (p.k === 'spark') { p.vx *= .96; p.vy = p.vy * .96 + .06 * k; p.life -= .018 * k; }
      else { p.vx *= .992; p.vy += (p.k === 'conf' ? .12 : p.k === 'bill' ? .14 : .26) * k; if (p.k === 'bill') { p.vx += Math.sin(p.flip) * .05; p.vy *= .985; } }
      p.x += p.vx * k; p.y += p.vy * k; p.r += (p.vr || 0) * k; p.flip += (p.vf || 0) * k;
      if (p.y > H + 40 || p.x < -60 || p.x > W + 60 || p.life <= 0) continue;
      keep.push(p); pcx = (p.front || p.k === 'spark') ? fcx : bcx;
      if (p.k === 'bill') drawBill(p); else if (p.k === 'coin') drawCoin(p);
      else if (p.k === 'conf' && ok(SP[CONF[p.v % CONF.length]])) sprite(SP[CONF[p.v % CONF.length]], p, (CONF[p.v % CONF.length] === 'conf_ribbon' || CONF[p.v % CONF.length] === 'streamer' ? 22 : 16) * p.s, 1, CONF[p.v % CONF.length] === 'conf_star' || CONF[p.v % CONF.length] === 'sparkle' ? 1 : Math.cos(p.flip));
      else if (p.k === 'conf') { pcx.save(); pcx.translate(p.x, p.y); pcx.rotate(p.r); pcx.scale(1, Math.cos(p.flip)); pcx.fillStyle = p.c; pcx.fillRect(-5 * p.s, -3 * p.s, 10 * p.s, 6 * p.s); pcx.restore(); }
      else { pcx.globalAlpha = Math.max(0, p.life); pcx.fillStyle = p.c; pcx.beginPath(); pcx.arc(p.x, p.y, 2.6, 0, 6.28); pcx.fill(); pcx.globalAlpha = 1; }
    }
    parts = keep.length > 900 ? keep.slice(-900) : keep;
    drawHost(now);
    raf = requestAnimationFrame(step);
  }
  // live chroma key of the green-screen clip, with a little bounce so she still dances if a clip is missing
  function drawHost(now) {
    if (!vid) return;
    const W2 = 384, H2 = 680, nowT = performance.now(); let useVid = !vid.dataset.bad && vid.readyState >= 2;
    { const endHold = WBV.on && vid.paused && tier >= lastTier && vid.currentTime >= (tier + 1) * curSEG - .2; // the final tier is paused on purpose at its end
      if (running && !endHold && !vid.dataset.bad && nowT - (vid._upT || nowT) > 1200) { // no new video frame for 1.2 s (iOS stalled seek / decoder): show this tier's still art and restart the clip
        if (nowT - (vid._fixT || 0) > 1000) { vid._fixT = nowT; try { if (WBV.on) { const st = tier * curSEG; if (vid.seeking || vid.currentTime < st - .05 || vid.currentTime >= (tier + 1) * curSEG - .09) vid.currentTime = st + .02; } } catch (e) {} const pp = vid.play(); if (pp && pp.catch) pp.catch(() => {}); }
        useVid = false; vid._swapT = 0; } }
    if (NOKEY && useVid) { // test switch ?nokey=1: show the win clip as a plain video (key colour left in), no per-frame keying at all
      if (vid.parentNode !== root) { vid.className = hcv0.className; vid.style.cssText = 'position:absolute;left:0;top:0;width:512px;height:906px;object-fit:fill;pointer-events:none;transform-origin:' + hcv0.style.transformOrigin; hcv0.after(vid); }
      root.querySelectorAll('video').forEach(v => { v.style.display = v === vid ? 'block' : 'none'; }); hcv0.style.visibility = 'hidden'; if (wGK) wGK.cv.style.visibility = 'hidden';
      if (WBV.on && !vid.paused && tier >= lastTier && vid.currentTime >= (tier + 1) * curSEG - .09) vid.pause(); vid._upT = nowT; return; }
    if (useVid && vid.seeking) return; // keep the last frame while the loop wraps (no blink)
    if (WBV.on && useVid && (vid.currentTime >= (tier + 1) * curSEG - .09 || vid.currentTime < tier * curSEG - .05)) { if (tier >= lastTier && !vid.paused && vid.currentTime >= (tier + 1) * curSEG - .09) vid.pause(); if (vid._lt !== undefined) return; } // outside this tier's part of the combined clip: keep the frame on screen; only the final tier pauses, a chain plays straight through // end of this tier's segment: pause and keep the last frame already on screen; never upload a frame from the next tier's part of the combined clip (Big showed Mega's first frame)
    if (!useVid && !vid.dataset.bad && hcv !== hcv0 && performance.now() - (vid._swapT || 0) < 1500) return; // next tier's clip is loading: keep her last frame on screen instead of flashing the still
    const src = useVid ? vid : vid._still; if (!useVid && !(src && src.complete && src.naturalWidth)) return;
    if (!useVid && vid._drawn === tier) return; // still image: key once
    if (wGK && wGK.lost && !wGK.bad && (wGKre | 0) < 3) { wGKre = (wGKre | 0) + 1; wGK.cv.remove(); if (hcv !== hcv0) { hcv0.style.visibility = 'visible'; hcv = hcv0; } wGK = undefined; } // iOS dropped the WebGL context: make a new one instead of falling back to the slow per-pixel key for good
    if (useVid && wGK === undefined) { wGK = (WB && WB.lite === 2) ? null : WB.glKey(W2, H2); if (wGK) { wGK.cv.className = hcv0.className; wGK.cv.style.transformOrigin = hcv0.style.transformOrigin; wGK.cv.style.visibility = 'hidden'; hcv0.after(wGK.cv); } }
    if (useVid && vid.requestVideoFrameCallback && !vid._rv) { vid._rv = 1; vid._nf = 1; const cb = () => { vid._nf = 1; try { vid.requestVideoFrameCallback(cb); } catch (e) {} }; try { vid.requestVideoFrameCallback(cb); } catch (e) { vid._rv = 0; } } // marks real new frames (perf, Dec 10)
    if (useVid && wGK && !wGK.lost && hcv === wGK.cv && vid._drawn === -1 && vid._lk === tier && (vid.currentTime === vid._lt || (vid._rv && !vid._nf && performance.now() - (vid._upT || 0) < 120))) return; // same video frame: nothing to redo
    if (useVid && wGK && !wGK.lost && wGK.draw(src, TIER[tier].k === 'm' ? 3 : 2, 0)) { vid._nf = 0; vid._lt = vid.currentTime; vid._lk = tier; vid._drawn = -1; vid._upT = performance.now(); if (hcv !== wGK.cv) { wGK.cv.style.visibility = 'visible'; hcv0.style.visibility = 'hidden'; hcv = wGK.cv; } return; } // GPU key: the WebGL canvas itself is shown, no copy
    if (hcv !== hcv0) { hcv0.style.visibility = 'visible'; if (wGK) wGK.cv.style.visibility = 'hidden'; hcv = hcv0; } // still image / CPU key draw on the 2D canvas
    hcx.clearRect(0, 0, W2, H2); hcx.drawImage(src, 0, 0, W2, H2);
    const img = hcx.getImageData(0, 0, W2, H2), d = img.data, mag = TIER[tier].k === 'm';
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (mag) { const lo = Math.min(r, b); if (lo > 120 && g < lo * .55) d[i + 3] = 0; else if (lo > 100 && g < lo * .75) { d[i + 3] = 140; d[i] = d[i + 2] = g + (lo - g) * .4; } }
      else { const m = Math.max(r, b); if (g > 110 && g > m * 1.45) d[i + 3] = 0; else if (g > 90 && g > m * 1.12) { d[i + 3] = 140; d[i + 1] = m; } }
    }
    hcx.putImageData(img, 0, 0); vid._drawn = useVid ? -1 : tier; if (useVid) vid._upT = performance.now();
  }


  // paint the light rays for a tier: wedges every 18 deg (rainbow set every 54 deg on iPhone's Super Mega), faded out from the centre like the old CSS mask (solid to 15 %, clear at 72 % of the radius)
  function paintRays(i) { const cs = getComputedStyle(root), col = (cs.getPropertyValue('--ray') || 'rgba(255,236,120,.55)').trim(), rb = WBV.on && i === 2;
    root.querySelectorAll('canvas.rays').forEach((c, j) => { const x = c.getContext('2d'), R = 512, D = Math.PI / 180; x.clearRect(0, 0, 1024, 1024); x.globalCompositeOperation = 'source-over';
      const set = j === 1 && rb ? [['rgba(255,110,110,.6)', 0], ['rgba(110,210,255,.6)', 18], ['rgba(150,255,120,.6)', 36]] : [[col, 0]], per = j === 1 && rb ? 54 : 18;
      for (let a0 = 0; a0 < 360; a0 += per) for (const [cc, off] of set) { const a = (a0 + off - 90) * D; x.fillStyle = cc; x.beginPath(); x.moveTo(R, R); x.arc(R, R, R * 1.5, a, a + 7 * D); x.closePath(); x.fill(); }
      const m = x.createRadialGradient(R, R, 0, R, R, R); m.addColorStop(.15, '#000'); m.addColorStop(.72, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = m; x.fillRect(0, 0, 1024, 1024); x.globalCompositeOperation = 'source-over'; }); }
  function setTier(i, first) {
    WB.sx && WB.sx.winTier(i); // each tier plays its own sound when it is shown: big, then mega, then super mega
    tier = i; root.className = 'art t' + i + (root._st || ''); paintRays(i); const t = root.querySelector('.ttl'); t.firstElementChild.innerHTML = TIER[i].title;
    t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
    if (!first) { if (i !== 2) root.classList.add('shake1'); const f = root.querySelector('.flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
    root.querySelector('.plq').style.top = (TIER[i].py * H) + 'px'; { const nm = root.querySelector('.num'); nm.style.position = 'relative'; nm.style.top = [10, 10, 4][i] + 'px'; } { const oy = .46 * H, pl = root.querySelector('.plq'), bx = root.querySelector('.bx'); pl.style.transformOrigin = '50% ' + (oy - (TIER[i].py * H - 40)) + 'px'; bx.style.transformOrigin = '50% ' + (oy - 704) + 'px'; [hcv0, wGK && wGK.cv].forEach(c => { if (c) c.style.transformOrigin = '50% ' + oy + 'px'; }); } setClip(i); 
  }

  // tier: name from cfg ('BIG WIN' | 'MEGA WIN' | 'SUPER MEGA WIN'), money: amount won, x: win in bets
  function winOverlay(tierName, money, x, auto) {
    return new Promise(res => {
      build();
      const turbo = !!(WB.state && WB.state.turbo); let seg = turbo ? 1400 : Math.round((WBV.on ? SEG : ((clips[TIER[0].clip] && clips[TIER[0].clip].duration) || 5.17)) * 1000); // one tier = one full play of its clip, then the next tier starts by itself
      const asc = (WB.cfg && WB.cfg.tiers ? WB.cfg.tiers.slice().reverse() : [{ min: 20 }, { min: 35 }, { min: 50 }]);
      let lastIdx = Math.max(0, asc.findIndex(t => t.name === tierName)); if (/SUPER/i.test(tierName)) lastIdx = 2; else if (/MEGA/i.test(tierName)) lastIdx = Math.max(lastIdx, 1); lastTier = lastIdx; if (lastIdx > 0 && !turbo) { seg = Math.round(seg * .55); WB._fxRate = 1 / .55; } else WB._fxRate = 1; if (WBV.on && iosV) { const fast = WB._fxRate > 1 && iosF && !iosF.dataset.bad; const nv = fast ? iosF : iosV; if (vid && vid !== nv) vid.pause(); TIER.forEach(t => { clips[t.clip] = nv; }); curSEG = fast ? SEG * .55 : SEG; } else if (vid) vid.playbackRate = WB._fxRate; // Big -> Mega (-> Super) chains play ~1.8x faster
      const bet = money / x, fmt = WB.fmt || (n => n.toFixed(2));
      // each tier gets its own ~3.5s segment: BIG counts 0 -> Mega threshold, MEGA counts to Super threshold, the last one to the final amount
      const stops = []; for (let i = 0; i <= lastIdx; i++) stops.push(i < lastIdx ? asc[i + 1].min * bet : money);
      root.querySelector('.bx').textContent = `x${x.toFixed(1)} bet`;
      root.querySelector('.num').innerHTML = WB.numHTML(fmt(0), 52);
      WB.fxBusy = 1; root.style.display = 'block'; root._st = ' st-in'; root.style.animation = ''; parts = []; acc = [0, 0, 0]; fwAcc = 0;
      setTier(0, true);
      running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); WB.sx && WB.sx.startLoop('coin-count');
      const num = root.querySelector('.num'); let skip = false, done = false, t0 = performance.now(), cur = 0, lastTick = 0;
      const close = () => { if (done) return; done = true; WB.sx && (WB.sx.stopWin(), WB.sx.stopLoop('coin-count')); root._st = ' st-out'; root.classList.remove('st-in'); root.classList.add('st-out'); root.style.transition = 'opacity .35s .05s'; root.style.opacity = 0;
        setTimeout(() => { running = false; WB.fxBusy = 0; cancelAnimationFrame(raf); if (vid) vid.pause(); root.style.display = 'none'; root.style.opacity = 1; root.style.transition = ''; root._st = ''; root.classList.remove('st-out'); parts = []; res(); }, 400); };
      root.onclick = () => { if (!skip) skip = true; else close(); };
      (function count(now) {
        if (done) return;
        let seg_i = Math.max(0, Math.min(lastIdx, Math.floor((now - t0) / seg))), p = Math.max(0, ((now - t0) - seg_i * seg) / seg);
        if (skip) { seg_i = lastIdx; p = 1; }
        const from = seg_i ? stops[seg_i - 1] : 0, to = stops[seg_i], e = seg_i === lastIdx && lastIdx > 0 ? 1 - Math.pow(1 - Math.min(1, p), 2) : seg_i === lastIdx ? 1 - Math.pow(1 - Math.min(1, p), 1.8) : Math.min(1, p); // last segment eases out so the count glides to a stop right as its clip ends
        { const v = fmt(from + (to - from) * e); if (num._v !== v) { num._v = v; WB.numSet(num, v, 52); } }
        if (now - lastTick > 140 && p < 1) { lastTick = now; num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick'); }
        { let to = -1; if (seg_i > cur) to = seg_i; else if (!skip && cur < lastIdx && now - t0 >= (cur + 1) * seg - 230) to = cur + 1; // start the 230 ms scale-out early so the next tier arrives exactly when its part of the clip starts
          if (to > cur) { cur = to; /* scale the old tier out, then the next one in */ root.classList.remove('st-in'); root.classList.add('st-out'); setTimeout(() => { if (done) return; root.classList.remove('st-out'); setTier(to); void root.offsetWidth; hcv.classList.remove('pop'); }, 230); } }
        if (seg_i === lastIdx && p >= 1) { num._v = fmt(money); WB.numSet(num, num._v, 52); skip = true; WB.sx && WB.sx.stopLoop('coin-count'); setTimeout(close, turbo ? 500 : 700); return; } // last clip over: close by itself, no tap needed
        requestAnimationFrame(count);
      })(t0);
    });
  }

  WB.winfx = { winOverlay };
  if (WB.screens) WB.screens.winOverlay = winOverlay;
  else document.addEventListener('DOMContentLoaded', () => { if (WB.screens) WB.screens.winOverlay = winOverlay; });
  setTimeout(() => { try { build(); } catch (e) {} }, 0); // clips exist from the start, so the first tap unlocks them on phones
})(window);
