// Full-screen moments: free-spins intro, in-grid badge, Big/Mega win overlay, free-spins total. Simple shapes, no assets.
(function (g) {
  const WB = g.WB, $ = id => document.getElementById(id), sc = $('screen'), cur = '₱';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const confetti = n => `<div class="confetti">${Array.from({ length: n }, () => `<i style="left:${rnd(0, 100)}%;background:hsl(${Math.floor(rnd(0, 360))},90%,60%);animation-delay:${rnd(0, 3)}s;animation-duration:${rnd(2.4, 4.6)}s"></i>`).join('')}</div>`;
  const streamers = () => `<div class="streamers">${Array.from({ length: 6 }, (_, i) => `<i style="left:${10 + i * 15}%;background:hsl(${i * 55},85%,55%);height:${90 + (i % 3) * 40}px"></i>`).join('')}</div>`;
  const countUp = (el, money, ms) => new Promise(res => { const t0 = performance.now(); (function step() { const p = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = WB.fmt(money * e); if (p < 1) requestAnimationFrame(step); else res(); })(); });
  const show = (cls, html) => { sc.className = cls; sc.innerHTML = html; sc.style.display = 'flex'; };
  const hide = () => { sc.style.display = 'none'; sc.innerHTML = ''; };
  const turbo = () => WB.state.turbo;
  WB.screens = {
    // "12 FREE SPINS WON" splash with START (reference: full-screen splash after the scatters land)
    fsIntro(n) { return new Promise(res => { WB.sfx.fs(); show('fsin', `${confetti(46)}<div class="emb">★</div><div class="big">${n}</div><div class="ttl">FREE SPINS<br>WON</div><p>All symbols on reel ${WB.cfg.freeSpins.fsGoldReel + 1} are gold framed symbols!<br>The multiplier increases after every win!</p><button class="gbtn pink" id="scgo">START</button>`); $('scgo').onclick = () => { hide(); res(); }; }); },
    // in-grid badge shown when free spins start / retrigger
    async badge(n, onCount) { const b = $('inbadge'); const P = 'assets/art/pop/'; b.innerHTML = `<img class="sun" src="${P}sun.webp"><img class="pl" src="${P}plaque.webp"><div class="dg">${WB.numHTML('+' + n, 74)}</div><img class="rb" src="${P}ribbon.webp"><img class="cf c1" src="${P}coins.webp"><img class="cf c2" src="${P}coins.webp"><img class="cf c3" src="${P}coins.webp">`; b.className = 'show'; $('popdim').className = 'show'; 
      // the REMAINING FREE SPIN counter counts up by n while the window is on screen
      if (onCount) { await new Promise(r => setTimeout(r, turbo() ? 250 : 500)); const steps = Math.min(n, 12), dur = turbo() ? 400 : 900; WB.sx && WB.sx.startLoop('coin-count'); for (let i = 1; i <= steps; i++) { onCount(Math.round(n * i / steps)); await new Promise(r => setTimeout(r, dur / steps)); } WB.sx && WB.sx.stopLoop('coin-count'); await new Promise(r => setTimeout(r, turbo() ? 300 : 600)); }
      else await new Promise(r => setTimeout(r, turbo() ? 900 : 1900));
      b.className = 'hide'; $('popdim').className = ''; await new Promise(r => setTimeout(r, 400)); b.className = ''; },
    // BIG / MEGA / SUPER MEGA WIN. Timing from the reference video (3 fps stills): overlay pops in ~0.3s, starts as BIG and the title upgrades
    // while the number counts up (BIG shown ~1.3s, then MEGA), then holds ~4s (auto) or until tap, then fades.
    winOverlay(tier, money, x, auto) { return new Promise(async res => { WB.sfx.big();
      const asc = WB.cfg.tiers.slice().reverse(), last = asc.findIndex(t => t.name === tier), bet = money / x, T = (1500 + 1100 * last) * (turbo() ? .4 : 1);
      show('win w0', `<div class="rays"></div>${confetti(40)}${streamers()}<div class="wbadge"><div class="wt" id="wtt"></div><div class="wn" id="wnum">0.00</div><div class="wx">x${x.toFixed(1)} bet</div></div><div class="taphint">tap to continue</div>`);
      let cur = -1; const t0 = performance.now(); await new Promise(r => { (function step() { const p = Math.min(1, (performance.now() - t0) / T), amt = money * (1 - Math.pow(1 - p, 2.2)); $('wnum').textContent = WB.fmt(amt);
        let idx = 0; for (let i = 0; i <= last; i++) if (amt >= asc[i].min * bet) idx = i; if (p >= 1) idx = last;
        if (idx !== cur) { cur = idx; const nm = asc[idx].name.replace(' WIN', ''); const tt = $('wtt'); tt.innerHTML = `${nm}<br><small>WIN</small>`; tt.style.animation = 'none'; void tt.offsetWidth; tt.style.animation = 'bpop .45s'; sc.className = 'win w' + Math.min(idx, 2); if (idx > 0) WB.sfx.big(); }
        if (p < 1) requestAnimationFrame(step); else r(); })(); });
      let done = false; const fin = () => { if (done) return; done = true; sc.style.transition = 'opacity .35s'; sc.style.opacity = 0; setTimeout(() => { hide(); sc.style.opacity = 1; sc.style.transition = ''; res(); }, 360); }; sc.onclick = fin; setTimeout(fin, auto ? (turbo() ? 1500 : 3800) : 20000); }); },
    // end of free spins: TOTAL WIN + COLLECT
    fsTotal(spins, money) { return new Promise(async res => { WB.sfx.big(); show('tot', `${confetti(46)}<div class="sub">${spins} FREE SPINS</div><div class="ttl2">TOTAL WIN</div><div class="wn" id="tnum">0.00</div><button class="gbtn pink" id="scgo">COLLECT</button>`);
      $('scgo').style.visibility = 'hidden'; await countUp($('tnum'), money, turbo() ? 800 : 2800); $('scgo').style.visibility = 'visible'; $('scgo').onclick = () => { hide(); res(); }; }); }
  };
})(window);
