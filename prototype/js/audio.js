// Placeholder synth cues (WebAudio). No samples, no third-party audio.
(function (g) {
  const WB = g.WB = g.WB || {}; let ac = null; WB.soundOn = true;
  function beep(f, d, type, vol, slide) {
    if (!WB.soundOn) return; try { ac = (WB.bgm && WB.bgm.ctx) || ac || new (g.AudioContext || g.webkitAudioContext)(); } catch (e) { return; } // one shared AudioContext (iPhone handles extra contexts badly)
    const t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    a.gain.setValueAtTime(vol || 0.08, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d);
  }
  WB.sfx = {
    spin() { beep(180, .12, 'square', .04, 120); }, stop(i) { beep(220 + (i || 0) * 30, .08, 'triangle', .07); },
    win(n) { beep(440 + (n || 0) * 70, .18, 'triangle', .09); }, pop() { beep(300, .1, 'sawtooth', .05, 700); },
    tick() { beep(900, .04, 'square', .05); }, wild() { beep(500, .25, 'sine', .08, 1200); },
    scatter() { beep(660, .3, 'sine', .09, 990); }, big() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .3, 'triangle', .1), i * 120)); },
    coin() { beep(988, .09, 'triangle', .09); setTimeout(() => beep(1319, .22, 'triangle', .09), 70); }, whoosh() { beep(900, .26, 'sawtooth', .035, 250); }, chip() { beep(220, .2, 'square', .07, 90); },
    fs() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25, 'triangle', .1), i * 90)); }
  };
  // looping background music, one track per mode (normal / free spins), gapless via WebAudio buffer loops with a crossfade.
  // Starts on the first tap, follows the Sound toggle, ducks under big stings.
  const B = WB.bgm = { ctx: null, gain: null, want: false, level: .32, ducked: false, cur: null, tr: {}, loading: false,
    files: { normal: ['assets/audio/bgm-normal.mp3', -14.9], scatter: ['assets/audio/bgm-scatter.mp3', -13.2] },
    mode() { return WB.state && WB.state.inFS ? 'scatter' : 'normal'; },
    start() { B.want = true; if (!B.ctx) { try { B.ctx = new (g.AudioContext || g.webkitAudioContext)(); } catch (e) { return; } }
      if (B.ctx.state === 'suspended') B.ctx.resume();
      if (!B.gain) { B.gain = B.ctx.createGain(); B.gain.gain.value = WB.soundOn ? B.level : 0; B.gain.connect(B.ctx.destination); }
      if (!B.loading) { B.loading = true; Object.keys(B.files).forEach(k => WB_ab(B.files[k][0]).then(ab => new Promise((ok, no) => B.ctx.decodeAudioData(ab, ok, no))).then(b => { B.tr[k] = { buf: b, g: null, src: null }; B.swap(true); }).catch(() => { (WB.sxErr = WB.sxErr || []).push('bgm-' + k); })); }
      else B.swap(true); if (!B.timer) B.timer = setInterval(() => B.swap(), 250); },
    // make the track for the current mode the audible one (crossfade ~1 s)
    swap(force) { if (!B.ctx || !B.gain) return; const m = B.mode(); if (!force && m === B.cur) return; const t = B.tr[m]; if (!t) return;
      const now = B.ctx.currentTime, trim = Math.pow(10, (-14 - B.files[m][1]) / 20);
      if (!t.src) { t.g = B.ctx.createGain(); t.g.gain.value = 0; t.g.connect(B.gain); t.src = B.ctx.createBufferSource(); t.src.buffer = t.buf; t.src.loop = true; t.src.connect(t.g); t.src.start(0); }
      t.g.gain.cancelScheduledValues(now); t.g.gain.setTargetAtTime(trim, now, .35);
      Object.keys(B.tr).forEach(k => { const o = B.tr[k]; if (k !== m && o.g) { o.g.gain.cancelScheduledValues(now); o.g.gain.setTargetAtTime(0, now, .35); } });
      B.cur = m; },
    duck(d) { B.ducked = d; B.sync(); },
    play() { B.swap(true); },
    sync() { if (B.gain) B.gain.gain.setTargetAtTime(WB.soundOn ? (B.ducked ? .11 : B.level) : 0, B.ctx.currentTime, .12); } };

  // ---- sample SFX (Josh's takes). Gains are normalised per file (measured mean/peak) so cues sit ~6-9 dB above the BGM.
  const SX = WB.sx = { buf: {}, loading: false, loops: {}, defs: {
    'whistle': [-11.7, -.2, -19], 'multiplier-up': [-19.7, -2.5, -20], 'multiplier-combine': [-19.7, -.8, -20], 'money-reveal': [-30.7, -10.5, -24], 'total-flies': [-26.8, -5.4, -13],
    'reel-stop': [-28, -1.6, -37], 'reel-spin': [-40, -16, -38], 'scatter-land': [-23, -1.6, -20], 'mega-win': [-23.7, -4.7, -20], 'big-win': [-19.1, -1.5, -20],
    'super-mega': [-18.4, -1.3, -20], 'button': [-22.8, -1.1, -24], 'coin-count': [-19.3, 0, -24], 'voice-panalo': [-21, -6.8, -19], 'voice-ang-galing': [-22.3, -6, -19], 'voice-swerte': [-21.8, -3.8, -19], 'scatter-time': [-21.2, -5.3, -18], 'total-win-land': [-22.4, -.6, -18], 'voice-taasan-pa': [-21.1, -3.7, -19], 'voice-isa': [-22.3, -5.6, -19], 'voice-dalawa': [-19.7, -4.2, -19], 'voice-tatlo': [-19.4, -3.7, -19], 'voice-naku-isa-pa': [-20.8, -2.9, -19] },
    load() { if (SX.loading || !B.ctx) return; SX.loading = true; Object.keys(SX.defs).forEach(n => WB_ab('assets/audio/sfx/' + n + '.mp3').then(ab => new Promise((ok, no) => B.ctx.decodeAudioData(ab, ok, no))).then(b => { SX.buf[n] = b; }).catch(e => { (WB.sxErr = WB.sxErr || []).push(n); try { SX.el = SX.el || {}; SX.el[n] = new Audio('assets/audio/sfx/' + n + '.mp3'); } catch (e2) {} })); },
    gain(n) { const d = SX.defs[n]; return Math.pow(10, (d[2] - d[0]) / 20); },
    bus() { if (!SX._bus) { const c = B.ctx.createDynamicsCompressor(); c.threshold.value = -4; c.knee.value = 0; c.ratio.value = 20; c.attack.value = .001; c.release.value = .08; c.connect(B.ctx.destination); SX._bus = c; } return SX._bus; },
    play(n, loop) { if (!WB.soundOn || (WB._audioAway && WB._audioAway())) return null; if (SX.el && SX.el[n] && !SX.buf[n]) { try { const a = SX.el[n]; a.currentTime = 0; a.loop = !!loop; a.volume = Math.min(1, SX.gain(n)); a.play().catch(() => {}); return { g: { gain: { setTargetAtTime() { a.volume = 0; } } }, stop() { a.pause(); } }; } catch (e) { return null; } } if (!B.ctx || !SX.buf[n]) return null; if (B.ctx.state === 'suspended') B.ctx.resume();
      const src = B.ctx.createBufferSource(), gn = B.ctx.createGain(); src.buffer = SX.buf[n]; src.loop = !!loop; gn.gain.value = SX.gain(n); src.connect(gn); gn.connect(SX.bus()); src.start(0); src.g = gn; return src; },
    startLoop(n) { if (SX.loops[n]) return; const s = SX.play(n, true); if (s) { SX.loops[n] = s; clearTimeout(SX['t' + n]); SX['t' + n] = setTimeout(() => SX.stopLoop(n), 9000); } },
    stopLoop(n) { const s = SX.loops[n]; if (!s) return; delete SX.loops[n]; try { s.g.gain.setTargetAtTime(0, B.ctx.currentTime, .05); s.stop(B.ctx.currentTime + .3); } catch (e) {} },
    win: null, winTier(i) { if (SX.win) { try { SX.win.g.gain.setTargetAtTime(0, B.ctx.currentTime, .08); SX.win.stop(B.ctx.currentTime + .4); } catch (e) {} } SX.win = SX.play(['big-win', 'mega-win', 'super-mega'][Math.max(0, Math.min(2, i))]); B.duck(true); clearTimeout(SX.dt); SX.dt = setTimeout(() => B.duck(false), 7200); },
    stopWin() { if (SX.win) { try { SX.win.g.gain.setTargetAtTime(0, B.ctx.currentTime, .15); SX.win.stop(B.ctx.currentTime + .6); } catch (e) {} SX.win = null; } clearTimeout(SX.dt); B.duck(false); } };
  const oStart = B.start; B.start = function () { oStart.apply(B, arguments); SX.load(); };
  // route the game's cue names to samples (old synth beeps stay for the cues Josh gave no sample for)
  const S0 = WB.sfx, synth = Object.assign({}, S0);
  S0.spin = () => { if (SX.buf['reel-spin']) SX.startLoop('reel-spin'); else synth.spin(); };
  S0.stop = i => { if (SX.buf['reel-stop']) { SX.play('reel-stop'); if (i >= 4 || (WB.state && WB.state.turbo)) SX.stopLoop('reel-spin'); } else synth.stop(i); };
  S0.scatter = () => { if (SX.buf['scatter-land']) SX.play('scatter-land'); else synth.scatter(); };
  S0.tick = () => { if (SX.buf['multiplier-up']) SX.play('multiplier-up'); else synth.tick(); };
  S0.combine = () => { if (SX.buf['multiplier-combine']) SX.play('multiplier-combine'); else synth.chip(); };
  S0.reveal = () => { SX.play('money-reveal'); };
  S0.fly = () => { if (SX.buf['total-flies']) SX.play('total-flies'); else synth.whoosh(); };
  S0.fs = () => { if (SX.buf['scatter-time']) SX.play('scatter-time'); else synth.fs(); };
  S0.landed = () => { if (SX.buf['total-win-land']) SX.play('total-win-land'); else synth.coin(); };
  S0.retrig = () => { if (SX.buf['voice-taasan-pa']) { SX.play('voice-taasan-pa'); B.duck(true); clearTimeout(S0._rd); S0._rd = setTimeout(() => B.duck(false), 1900); } };
  // host counts the scatters as they land: isa, dalawa, tatlo; after dalawa, "naku isa pa" while the last reels are still spinning. scatterCount(0) resets.
  S0.countOn = false; // Josh (Dec 10): counting voice lines switched off for now; set WB.sfx.countOn = true to bring them back
  S0.scatterCount = (n, waiting) => { clearTimeout(S0._nk); if (!n) { S0._wh = 0; return; } if (n >= 3 && !S0._wh) { S0._wh = 1; SX.play('whistle'); } if (!S0.countOn) return; const nm = n === 1 ? 'voice-isa' : n === 2 ? 'voice-dalawa' : n === 3 ? 'voice-tatlo' : null; if (!nm) return; SX.play(nm);
    if (n === 2 && waiting) { const d = (SX.buf['voice-dalawa'] ? SX.buf['voice-dalawa'].duration : 1.15) * 1000 + 200; S0._nk = setTimeout(() => SX.play('voice-naku-isa-pa'), d); } };
  S0.big = () => { if (SX.buf['big-win']) SX.winTier(0); else synth.big(); };
  S0.button = () => { SX.play('button'); };
  // opening host line when the player first enters the game (HTMLAudio so it is ready before the first tap)
  // enter sound through Web Audio too: an <audio> element on iPhone switches the audio session and could leave the Web Audio sounds silent afterwards
  S0.enter = () => { if (!WB.soundOn || !B.ctx) return; const go = b => { try { const s = B.ctx.createBufferSource(); s.buffer = b; s.connect(B.ctx.destination); s.start(0); B.duck(true); clearTimeout(S0._ed); S0._ed = setTimeout(() => B.duck(false), 2500); } catch (e) {} };
    if (SX.buf['enter-game']) return go(SX.buf['enter-game']); WB_ab('assets/audio/sfx/enter-game.mp3').then(ab => new Promise((ok, no) => B.ctx.decodeAudioData(ab, ok, no))).then(b => { SX.buf['enter-game'] = b; go(b); }).catch(() => {}); };
  // iPhone: play game audio as 'playback' (Safari's default for Web Audio is 'ambient', which the silent switch mutes), and wake the context if iOS suspends or interrupts it
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  // iPhone silent switch: Safari mutes Web Audio unless a normal media element is playing. A silent looping <audio> started on the first tap
  // puts the page in 'playback' mode, so every Web Audio sound plays (the usual fix for iOS web games; older iOS has no audioSession API).
  let SIL = null; const silent = () => { if (SIL) { if (SIL.paused && !document.hidden) SIL.play().catch(() => {}); return; }
    const n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    SIL = document.createElement('audio'); SIL.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); SIL.loop = true; SIL.setAttribute('playsinline', ''); SIL.setAttribute('x-webkit-airplay', 'deny'); SIL.preload = 'auto'; WB._sil = SIL; SIL.play().catch(() => {}); };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => g.addEventListener(ev, () => { if (WB.soundOn) silent(); }, true));
  // out of focus (other browser tab, other site tab, app switch): all game audio stops; it comes back when the player returns (Josh, Dec 10)
  const setAway = v => { away = v; if (v) { if (B.ctx && B.ctx.state === 'running') B.ctx.suspend().catch(() => {}); if (SIL) SIL.pause(); } else { wake(); if (SIL && WB.soundOn) SIL.play().catch(() => {}); } };
  document.addEventListener('visibilitychange', () => setAway(document.hidden)); g.addEventListener('blur', () => setAway(true)); g.addEventListener('focus', () => setAway(document.hidden));
  g.addEventListener('pagehide', () => setAway(true)); g.addEventListener('pageshow', () => setAway(document.hidden));
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => g.addEventListener(ev, () => { if (away && !document.hidden) setAway(false); }, true)); WB._audioAway = () => away;
  let away = false; const wake = () => { if (B.ctx && B.want && !away && B.ctx.state !== 'running' && !document.hidden) { const p = B.ctx.resume(); if (p && p.catch) p.catch(() => {}); } };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => g.addEventListener(ev, wake, true)); document.addEventListener('visibilitychange', wake); setInterval(wake, 1000);
  // host cheer on a made match: random line, never the same twice in a row, never over itself
  S0.cheer = () => { if (S0._cheer && performance.now() - S0._cheerT < 1500) return; const L = ['voice-panalo', 'voice-ang-galing', 'voice-swerte'].filter(n => n !== S0._cheerLast); const n = L[Math.floor(Math.random() * L.length)]; if (!SX.buf[n]) return; S0._cheerLast = n; S0._cheerT = performance.now(); S0._cheer = SX.play(n); };
  g.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('button'); if (b && !b.disabled) S0.button(); }, true);
  // music and sound files are downloaded during the loading screen (decoding still waits for the first tap, which iPhone requires),
  // so nothing heavy downloads after GET STARTED (Josh, Dec 10: core UI felt slow right after entering)
  { const urls = Object.keys(B.files).map(k => B.files[k][0]).concat(Object.keys(SX.defs).map(n => 'assets/audio/sfx/' + n + '.mp3'), ['assets/audio/sfx/enter-game.mp3']);
    (g.WB_LOAD_WAIT = g.WB_LOAD_WAIT || []).push(Promise.all(urls.map(u => WB_ab(u).catch(() => {})))); }
})(typeof globalThis !== 'undefined' ? globalThis : window);
