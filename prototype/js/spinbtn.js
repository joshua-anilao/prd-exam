// Spin button as a keyed video: an idle loop, and a press clip (sparkles) that plays once when the button is pressed or touched.
// The clips are on a flat grey (116) plate, which is keyed out here; falls back to the still button art if the clips can't play.
(function (global) {
  const btn = document.getElementById('spin'); if (!btn) return;
  const SZ = 280; let gk = (WB && WB.lite === 2) ? null : WB.glKey(256, 256), cv = null, cx = null; // GPU key; the CPU key takes over if the GPU gives empty frames
  const useCPU = () => { const c = document.createElement('canvas'); c.width = c.height = SZ; c.id = 'spinvid'; if (cv && cv.parentNode) cv.replaceWith(c); cv = c; cx = c.getContext('2d', { willReadFrequently: true }); gk = null; };
  if (gk) { cv = gk.cv; cv.id = 'spinvid'; } else useCPU();
  const mk = (src, loop) => { const v = document.createElement('video'); WBV.set(v, src); v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.loop = loop; v.preload = 'auto'; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;z-index:-1;pointer-events:none'; document.body.appendChild(v); return v; };
  const idle = mk('assets/art/ui/spin-idle.mp4?v=2', true), press = mk('assets/art/ui/spin-press.mp4?v=2', false);
  idle.playbackRate = 5; press.playbackRate = 5; // faster than the source clips
  let blank = 0, cur = idle, ok = false, n = 0, lastT = -1, lastEl = null;
  const ready = () => { if (++n === 2) { ok = true; btn.appendChild(cv); document.body.classList.add('spinvid'); idle.play().catch(() => {}); } };
  [idle, press].forEach(v => { let seen = false; ['loadeddata', 'loadedmetadata'].forEach(ev => v.addEventListener(ev, () => { if (!seen) { seen = true; ready(); } })); });
  idle.addEventListener('error', () => { document.body.classList.remove('spinvid'); ok = false; }); press.addEventListener('error', () => { document.body.classList.remove('spinvid'); ok = false; });
  press.addEventListener('ended', () => { cur = idle; idle.currentTime = 0; idle.playbackRate = 5; idle.play().catch(() => {}); });
  const down = () => { if (!ok || btn.disabled) return; cur = press; idle.pause(); press.currentTime = 0; press.playbackRate = 5; press.play().catch(() => {}); };
  ['pointerdown', 'touchstart'].forEach(ev => btn.addEventListener(ev, down, { passive: true }));
  document.addEventListener('pointerdown', () => { if (ok && cur === idle && idle.paused) idle.play().catch(() => {}); }, true);
  function frame() {
    requestAnimationFrame(frame);
    if (!ok || document.hidden || !btn.offsetParent) return;
    const el = cur; if (el.readyState < 2 || (el === lastEl && el.currentTime === lastT)) return; lastEl = el; lastT = el.currentTime;
    if (gk) { if (gk.draw(el, 1, 0)) return; useCPU(); }
    cx.drawImage(el, 0, 0, SZ, SZ); const img = cx.getImageData(0, 0, SZ, SZ), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], m = Math.max(Math.abs(r - 116), Math.abs(g - 116), Math.abs(b - 116));
      if (m < 16) { d[i + 3] = 0; continue; }
      if (m < 38) { const a = (m - 16) / 22; d[i + 3] = a * 255; d[i] = Math.max(0, Math.min(255, (r - 116 * (1 - a)) / a)); d[i + 1] = Math.max(0, Math.min(255, (g - 116 * (1 - a)) / a)); d[i + 2] = Math.max(0, Math.min(255, (b - 116 * (1 - a)) / a)); } }
    { let op = 0; for (let j = 3; j < d.length; j += 4 * 499) if (d[j] > 200) { op = 1; break; } if (op) blank = 0; else if (++blank > 90) { ok = false; document.body.classList.remove('spinvid'); cv.remove(); return; } } // empty frames: fall back to the still button art
    cx.putImageData(img, 0, 0);
  }
  requestAnimationFrame(frame);
})(window);
