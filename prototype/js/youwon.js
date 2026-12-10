// "YOU HAVE WON" full-screen screen shown when free spins end (replaces WB.screens.fsTotal).
// Art: assets/win/you-have-won.mp4 (YW9 loop, 5s, start = end frame so it loops seamlessly); falls back to you-have-won.webp.
// The plaque in the art is blank; the amount is drawn on it with the gold number atlas (WB.numHTML).
// Also replaces WB.screens.fsIntro (Free Spins intro, art assets/win/fs-intro.mp4). Sequence (You Have Won): white flash -> art zooms in -> plaque glow -> amount pops in and counts up -> coin burst -> "TAP TO COLLECT".
(function (g) {
  const WB = g.WB; if (!WB) return;
  const PLAQUE_Y = 0.52, PLAQUE_W = 0.66, NUM_H = 58;   // plaque centre (share of stage height), usable width (share of stage width), glyph height px
  const css = `
#ywn{position:absolute;inset:0;z-index:40;display:none;overflow:hidden;background:#14081f;cursor:pointer}
#ywn .art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.12)}
#ywn.go .art{animation:ywArt .7s cubic-bezier(.2,.9,.3,1.15) .12s forwards}
#ywn .fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
#ywn.go .fl{animation:ywFl .55s ease-out}
#ywn .glow{position:absolute;left:50%;top:${PLAQUE_Y * 100}%;width:78%;height:120px;transform:translate(-50%,-50%);border-radius:40px;background:radial-gradient(closest-side,#ffe9a0aa,#ffb34000);opacity:0;pointer-events:none}
#ywn.go .glow{animation:ywGlow 2.4s ease-in-out .7s infinite}
#ywn .amt{position:absolute;left:50%;top:${PLAQUE_Y * 100}%;display:flex;align-items:flex-start;white-space:nowrap;transform:translate(-50%,-50%) scale(0);filter:drop-shadow(0 4px 0 #4a0f3a) drop-shadow(0 0 12px #ffcf5a88)}
#ywn .amt .ng{display:block}
#ywn.num .amt{transform:translate(-50%,-50%) scale(var(--s,1));animation:ywPop .45s cubic-bezier(.3,1.6,.5,1) forwards}
#ywn.done .amt{animation:ywBump .5s ease-out}
#ywn .tap{position:absolute;left:0;right:0;bottom:5%;text-align:center;font:900 22px system-ui;color:#fff6d0;letter-spacing:2px;-webkit-text-stroke:1px #5a1040;text-shadow:0 3px 0 #5a1040;opacity:0}
#ywn.done .tap{animation:ywBlink 1.2s ease-in-out .4s infinite}
#ywn .bz,#fsi .bz{position:absolute;left:0;top:0;pointer-events:none;will-change:transform}
@keyframes ywArt{to{opacity:1;transform:scale(1)}}
@keyframes ywFl{0%{opacity:.95}100%{opacity:0}}
@keyframes ywGlow{0%,100%{opacity:.25}50%{opacity:.7}}
@keyframes ywPop{0%{transform:translate(-50%,-50%) scale(0)}100%{transform:translate(-50%,-50%) scale(var(--s,1))}}
@keyframes ywBump{0%{transform:translate(-50%,-50%) scale(var(--s,1))}35%{transform:translate(-50%,-50%) scale(calc(var(--s,1)*1.18))}100%{transform:translate(-50%,-50%) scale(var(--s,1))}}
@keyframes ywBlink{0%,100%{opacity:.35}50%{opacity:1}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let root, vid, img, amt, useImg = false;
  function build() {
    const stage = document.getElementById('stage') || document.body;
    root = document.createElement('div'); root.id = 'ywn';
    root.innerHTML = `<video class="art" muted playsinline loop preload="auto" data-src="assets/win/you-have-won.mp4"></video><img class="art" src="assets/win/you-have-won.webp" alt="" style="display:none"><div class="glow"></div><div class="amt"></div><div class="fl"></div><div class="tap">TAP TO COLLECT</div>`;
    stage.appendChild(root);
    vid = root.querySelector('video'); vid.setAttribute('webkit-playsinline', ''); { const u = vid.getAttribute('data-src'); WBV.set(vid, u); } img = root.querySelector('img'); amt = root.querySelector('.amt');
    vid.onerror = () => { if (!vid.src || (vid.error && vid.error.code === 1)) return; if (!vid._rt) { vid._rt = 1; WBV.set(vid, vid.getAttribute('data-src')); return; } useImg = true; vid.style.display = 'none'; img.style.display = 'block'; };
  }
  const label = v => { const s = WB.fmt(v); return s.indexOf('₱') >= 0 ? s : '₱' + s; };
  function draw(v) {
    if (WB.numSet) WB.numSet(amt, label(v), NUM_H); else amt.innerHTML = `<span style="font:900 ${NUM_H}px system-ui;color:#ffe08a">${label(v)}</span>`;
    const w = amt.offsetWidth, max = root.clientWidth * PLAQUE_W; amt.style.setProperty('--s', w > max ? (max / w).toFixed(3) : 1);
  }
  // coin/confetti burst from the plaque, using the win fx sprites
  function burst() { burstAt(root, PLAQUE_Y); }
  function burstAt(host, fy) {
    const W = host.clientWidth, H = host.clientHeight, cx = W / 2, cy = H * fy;
    const srcs = ['coin0', 'coin1', 'coin2', 'coin3', 'coin0', 'coin2', 'bill0', 'bill1', 'conf_red', 'conf_star', 'conf_ribbon', 'sparkle'];
    for (let i = 0; i < 34; i++) {
      const el = document.createElement('img'); el.className = 'bz'; el.src = `assets/win/fx/${srcs[i % srcs.length]}.webp`;
      const sz = 22 + Math.random() * 26; el.style.width = sz + 'px'; host.appendChild(el);
      let x = cx + (Math.random() - .5) * 120, y = cy, vx = (Math.random() - .5) * 14, vy = -6 - Math.random() * 12, r = Math.random() * 360, vr = (Math.random() - .5) * 20, t = 0;
      (function step() { t++; vy += .45; x += vx; y += vy; r += vr; el.style.transform = `translate(${x - sz / 2}px,${y - sz / 2}px) rotate(${r}deg)`; el.style.opacity = Math.max(0, 1 - t / 90);
        if (t < 90 && host.style.display !== 'none') requestAnimationFrame(step); else el.remove(); })();
    }
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function countUp(money, ms, skip) { return new Promise(res0 => { const res = () => { WB.sx && WB.sx.stopLoop('coin-count'); res0(); }; WB.sx && WB.sx.startLoop('coin-count'); const t0 = performance.now(); (function step() { const p = skip.v ? 1 : Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - p, 3); draw(money * e); if (p < 1) requestAnimationFrame(step); else res(); })(); }); }

  WB.screens = WB.screens || {};
  WB.screens.fsTotal = function (spins, money) {
    return new Promise(async res => {
      if (!root) build();
      const turbo = WB.state && WB.state.turbo, skip = { v: false };
      if (WB.sfx && WB.sfx.big) WB.sfx.big();
      root.className = ''; root.style.display = 'block'; root.style.opacity = 1; WB.fullCover = 1; draw(0);
      if (!useImg) { try { vid.currentTime = 0; vid.play().catch(() => {}); } catch (e) {} }
      void root.offsetWidth; root.className = 'go';                      // 1. flash + art zoom-in
      let ready = false; root.onclick = () => { if (!ready) { skip.v = true; return; } close(); };
      await wait(turbo ? 150 : 350);
      root.className = 'go num';                                         // 2. amount pops onto the plaque
      await wait(turbo ? 80 : 150);
      await countUp(money, turbo ? 800 : 2800, skip);                    // 3. count up (tap skips)
      draw(money); root.className = 'go num done';              // 4. bump + coin burst + TAP TO COLLECT
      ready = true; setTimeout(() => { if (root.style.display === 'block') close(); }, turbo ? 1200 : 2800);   // closes by itself
      let closed = false;
      function close() { if (closed) return; closed = true; if (WB.fsEndEarly) { const f = WB.fsEndEarly; WB.fsEndEarly = null; f(); } root.onclick = null;
        // the game behind is back in normal (blue) mode and redrawn BEFORE this screen starts fading (Josh, Dec 10 7:45 PM): drawing was skipped while fullCover was set
        WB.fullCover = 0; requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => { root.style.transition = 'opacity .5s'; root.style.opacity = 0;
        setTimeout(() => { root.style.display = 'none'; root.style.transition = ''; root.className = ''; try { vid.pause(); } catch (e) {} res(); }, 520); }))); }
    });
  };
  // ---- Free Spins intro ("CONGRATS / FREE GAME / <n> / FREE SPIN"), replaces WB.screens.fsIntro ----
  // Art: assets/win/fs-intro.mp4 (FSI-A loop, 5s, start = end frame); falls back to fs-intro.webp. The count spot in the art is empty.
  const FS_Y = 0.405, FS_H = 150;
  const css2 = `
#fsi{position:absolute;inset:0;z-index:40;display:none;overflow:hidden;background:#3a2408;cursor:pointer}
#fsi .art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.12)}
#fsi.go .art{animation:ywArt .6s cubic-bezier(.2,.9,.3,1.15) .1s forwards}
#fsi .fl{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff3b0,#ffc83d 75%);opacity:0;pointer-events:none}
#fsi.go .fl{animation:ywFl .5s ease-out}
#fsi .cnt{position:absolute;left:50%;top:${FS_Y * 100}%;display:flex;align-items:flex-start;transform:translate(-50%,-50%) scale(0);filter:drop-shadow(0 5px 0 #4a2a00) drop-shadow(0 0 18px #fff2a8)}
#fsi .cnt .ng{display:block}
#fsi.num .cnt{transform:translate(-50%,-50%) scale(1);animation:fsSlam .5s cubic-bezier(.3,1.5,.5,1)}
#fsi.done .cnt{animation:fsBeat 1.1s ease-in-out infinite}
#fsi .tap{position:absolute;left:0;right:0;bottom:4%;text-align:center;font:900 22px system-ui;color:#fff6d0;letter-spacing:2px;-webkit-text-stroke:1px #5a2a00;text-shadow:0 3px 0 #5a2a00;opacity:0}
#fsi.done .tap{animation:ywBlink 1.2s ease-in-out .3s infinite}
@keyframes fsSlam{0%{transform:translate(-50%,-50%) scale(2.6);opacity:0}60%{opacity:1}100%{transform:translate(-50%,-50%) scale(1)}}
@keyframes fsBeat{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.07)}}`;
  const st2 = document.createElement('style'); st2.textContent = css2; document.head.appendChild(st2);
  let fr, fv, fimg, fcnt, fUseImg = false;
  function buildFs() {
    const stage = document.getElementById('stage') || document.body;
    fr = document.createElement('div'); fr.id = 'fsi';
    fr.innerHTML = `<video class="art" muted playsinline loop preload="auto" data-src="assets/win/fs-intro.mp4"></video><img class="art" src="assets/win/fs-intro.webp" alt="" style="display:none"><div class="cnt"></div><div class="fl"></div><div class="tap">TAP TO START</div>`;
    stage.appendChild(fr); fv = fr.querySelector('video'); fv.setAttribute('webkit-playsinline', ''); { const u = fv.getAttribute('data-src'); WBV.set(fv, u); } fimg = fr.querySelector('img'); fcnt = fr.querySelector('.cnt');
    fv.onerror = () => { if (!fv.src || (fv.error && fv.error.code === 1)) return; if (!fv._rt) { fv._rt = 1; WBV.set(fv, fv.getAttribute('data-src')); return; } fUseImg = true; fv.style.display = 'none'; fimg.style.display = 'block'; };
  }
  WB.screens.fsIntro = function (n) {
    return new Promise(async res => {
      if (!fr) buildFs();
      const S = WB.state || {}, turbo = S.turbo;
      if (WB.sfx && WB.sfx.fs) WB.sfx.fs();
      fr.className = ''; fr.style.display = 'block'; fr.style.opacity = 1; WB.fullCover = 1;
      fcnt.innerHTML = WB.numHTML ? WB.numHTML(String(n), FS_H) : `<span style="font:900 ${FS_H}px system-ui;color:#ffe08a">${n}</span>`;
      if (!fUseImg) { try { fv.currentTime = 0; fv.play().catch(() => {}); } catch (e) {} }
      void fr.offsetWidth; fr.className = 'go';                           // 1. flash + art zoom-in (text is in the art)
      let ready = false, closed = false;
      const close = () => { if (closed) return; closed = true; if (WB.fsStartEarly) { const f = WB.fsStartEarly; WB.fsStartEarly = null; f(); } fr.onclick = null;
        // the game behind switches to free-spins (yellow) mode and is redrawn BEFORE the intro starts fading (Josh, Dec 10): drawing was skipped while fullCover was set
        WB.fullCover = 0; requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => { fr.style.transition = 'opacity .5s'; fr.style.opacity = 0;
        setTimeout(() => { fr.style.display = 'none'; fr.style.transition = ''; fr.className = ''; try { fv.pause(); } catch (e) {} res(); }, 520); }))); };
      fr.onclick = () => { if (ready) close(); };
      await wait(turbo ? 120 : 280);
      fr.className = 'go num';                                            // 2. count slams onto the empty glow
      burstAt(fr, FS_Y);
      await wait(turbo ? 300 : 600);
      fr.className = 'go num done'; ready = true;                         // 3. count beats + TAP TO START
      setTimeout(close, turbo ? 1000 : 2200);             // autoplay continues on its own
    });
  };
  setTimeout(() => { try { if (!root) build(); if (!fr) buildFs(); } catch (e) {} }, 0); // build early so the first tap unlocks both clips on phones
})(window);
