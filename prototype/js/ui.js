// Sheets, menu pages (Paytable / Rules / History), bet + auto-spin popups, splash. Layout mirrors the reference video; art is placeholder.
(function (g) {
  const WB = g.WB, S = WB.state, $ = id => document.getElementById(id), cur = '₱', fmt = WB.fmt;
  const shade = $('shade');
  function openSheet(id) { shade.style.display = 'block'; $(id).classList.add('open'); }
  function closeSheet(id) { $(id).classList.remove('open'); if (!document.querySelector('.sheet.open')) shade.style.display = 'none'; }
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeSheet(b.dataset.close)); shade.onclick = () => { document.body.classList.remove('betopen'); document.querySelectorAll('.sheet.open').forEach(s => closeSheet(s.id)); };

  // ---------- Bet options: three linked wheels (size, level, amount). Scrolling any one updates the others. ----------
  const IH = 54; let ps = S.size, pl = S.level; const lockW = {};
  const combos = new Map(); for (const sz of WB.betSizes) for (const lv of WB.betLevels) { if (!WB.validCombo(sz, lv)) continue; const t = +(sz * lv * WB.baseBet).toFixed(2); if (!combos.has(t) || sz > combos.get(t).s) combos.set(t, { s: sz, l: lv }); }
  const AMTS = [...combos.entries()].sort((x, y) => x[0] - y[0]); // unique totals, ascending
  const idxOf = { wsize: () => WB.betSizes.indexOf(ps), wlevel: () => WB.betLevels.indexOf(pl), wamt: () => { const t = +(ps * pl * WB.baseBet).toFixed(2); return AMTS.findIndex(a => a[0] === t); } };
  function fill(el, items) { el.innerHTML = items.map(t => `<div>${t}</div>`).join(''); }
  fill($('wsize'), WB.betSizes.map(v => WB.fmtSize(v))); fill($('wlevel'), WB.betLevels); fill($('wamt'), AMTS.map(a => cur + fmt(a[0]))); $('wbase').innerHTML = `<div>${WB.baseBet}</div>`;
  function paintSel() { for (const id of ['wsize', 'wlevel', 'wamt']) { const i = idxOf[id](); [...$(id).children].forEach((d, k) => d.classList.toggle('sel', k === i)); } }
  function syncOthers(except, smooth) { for (const id of ['wsize', 'wlevel', 'wamt']) { if (id === except) continue; const i = idxOf[id](); if (i < 0) continue; lockW[id] = true; $(id).scrollTo({ top: i * IH, behavior: smooth ? 'smooth' : 'auto' }); setTimeout(() => lockW[id] = false, smooth ? 450 : 120); } }
  function renderPick(scroll) { paintSel(); if (scroll) syncOthers(null, false); }
  let mvT; function markMoving() { $('betsheet').classList.add('moving'); clearTimeout(mvT); mvT = setTimeout(() => $('betsheet').classList.remove('moving'), 330); }
  const applyIdx = { wsize: i => { ps = WB.betSizes[i]; if (!WB.validCombo(ps, pl)) pl = 1; }, wlevel: i => { pl = WB.betLevels[i]; if (!WB.validCombo(ps, pl)) ps = WB.minSizeMulti; }, wamt: i => { ps = AMTS[i][1].s; pl = AMTS[i][1].l; } };
  const lens = { wsize: WB.betSizes.length, wlevel: WB.betLevels.length, wamt: AMTS.length };
  function onWheel(id) {
    const el = $(id); let t, drag = null;
    el.addEventListener('scroll', () => { if (lockW[id]) return; markMoving(); clearTimeout(t);
      const i = Math.max(0, Math.min(lens[id] - 1, Math.round(el.scrollTop / IH))); if (i !== idxOf[id]()) { applyIdx[id](i); paintSel(); syncOthers(id, false); }
      t = setTimeout(() => { lockW[id] = true; el.scrollTo({ top: idxOf[id]() * IH }); setTimeout(() => lockW[id] = false, 80); }, 140); });
    el.addEventListener('click', e => { if (drag && drag.moved) return; const i = [...el.children].indexOf(e.target); if (i >= 0) { applyIdx[id](i); paintSel(); el.scrollTo({ top: i * IH, behavior: 'smooth' }); syncOthers(id, true); } });
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; drag = { y: e.clientY, top: el.scrollTop, moved: false }; markMoving(); el.style.scrollSnapType = 'none'; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (!drag) return; const dy = (e.clientY - drag.y) / (WB.stageScale || 1); if (Math.abs(dy) > 4) drag.moved = true; el.scrollTop = drag.top - dy; });
    const end = () => { if (!drag) return; el.style.scrollSnapType = ''; el.scrollTo({ top: Math.round(el.scrollTop / IH) * IH, behavior: 'smooth' }); setTimeout(() => drag = null, 50); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  ['wsize', 'wlevel', 'wamt'].forEach(onWheel);
  const openBet = () => { if (S.busy || S.auto) return; ps = S.size; pl = S.level; document.body.classList.add('betopen'); renderPick(true); openSheet('betsheet'); setTimeout(() => renderPick(true), 320); };
  const closeBet = () => { document.body.classList.remove('betopen'); closeSheet('betsheet'); };
  // ---------- Buy Bonus dialog: bet stepper, quantity stepper, price, total price, Buy & Play ----------
  const BUYBETS = [0.3, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].map(t => AMTS.find(a => a[0] === t)).filter(Boolean); // bets offered in the Buy Bonus dialog (Josh)
  let bi = 0, bq = 1; const BQMAX = 10;
  const price1 = () => +(BUYBETS[bi][0] * WB.cfg.featureBuy.costX).toFixed(2);
  function buyPaint() { const p = price1(), tot = +(p * bq).toFixed(2); $('bbet').textContent = fmt(BUYBETS[bi][0]); $('bqty').textContent = bq; $('bprice').textContent = cur + ' ' + fmt(p); $('btotal').textContent = cur + ' ' + fmt(tot); $('buyok').classList.toggle('off', tot > S.balance); }
  $('buybtn').onclick = () => { if (S.busy || S.auto || S.inFS) return; bi = Math.max(0, BUYBETS.reduce((k, a, n) => a[0] <= WB.bet() ? n : k, 0)); bq = 1; buyPaint(); openSheet('buysheet'); };
  $('bbm').onclick = () => { bi = Math.max(0, bi - 1); buyPaint(); }; $('bbp').onclick = () => { bi = Math.min(BUYBETS.length - 1, bi + 1); buyPaint(); };
  $('bqm').onclick = () => { bq = Math.max(1, bq - 1); buyPaint(); }; $('bqp').onclick = () => { bq = Math.min(BQMAX, bq + 1); buyPaint(); };
  $('buyok').onclick = () => { const tot = +(price1() * bq).toFixed(2); if (tot > S.balance) { WB.toast && WB.toast('Insufficient balance'); return; }
    S.size = BUYBETS[bi][1].s; S.level = BUYBETS[bi][1].l; WB.hud(); closeSheet('buysheet'); WB.buyFreeSpins(bq); };
  $('betbtn').onclick = openBet; $('bet').onclick = openBet;
  $('maxbet').onclick = () => { ps = WB.betSizes[WB.betSizes.length - 1]; pl = WB.betLevels[WB.betLevels.length - 1]; paintSel(); syncOthers(null, true); };
  $('betok').onclick = () => { S.size = ps; S.level = pl; WB.hud(); closeBet(); };
  document.querySelector('[data-close=betsheet]').onclick = closeBet;

  // ---------- Auto spin ----------
  let autoN = 10; const chips = [10, 30, 50, 80, 1000];
  $('autochips').innerHTML = chips.map(n => `<button data-n="${n}" class="${n === autoN ? 'sel' : ''}">${n}</button>`).join('');
  $('autochips').onclick = e => { const b = e.target.closest('button'); if (!b) return; autoN = +b.dataset.n; [...$('autochips').children].forEach(c => c.classList.toggle('sel', c === b)); };
  { // tap = start auto-spin at once with the last chosen count; press and hold = open the auto-spin window
    let holdT = null, held = false; const ab = $('auto');
    ab.onpointerdown = () => { held = false; clearTimeout(holdT); if (S.busy || S.auto) return; holdT = setTimeout(() => { held = true; openSheet('autosheet'); }, 480); };
    const up = () => clearTimeout(holdT); ab.onpointerup = up; ab.onpointerleave = up; ab.onpointercancel = up;
    ab.onclick = () => { if (held) { held = false; return; } if (S.busy || S.auto) return; S.auto = 1e9; WB.hud(); WB.spin(); }; } // one tap = endless auto-spin (shows the infinity sign)
  $('autostart').onclick = () => { closeSheet('autosheet'); S.auto = autoN; WB.hud(); WB.spin(); };

  // ---------- Menu ----------
  const menu = $('menu'), page = $('page'); let curNav = null;
  const thumb = id => { const c = document.createElement('canvas'); c.width = c.height = 160; WB.skin.drawSymbol(c.getContext('2d'), id, 0, 0, 160, false, 0); return c; };
  function setPage(title, html, back) { $('ptitle').textContent = title; $('pbody').innerHTML = ''; if (typeof html === 'string') $('pbody').innerHTML = html; else $('pbody').appendChild(html); page.style.display = 'flex'; $('pback').style.display = back ? 'block' : 'none'; }
  function miniGrid(valid) { // 5x4 dot grid: left-to-right win line (valid) vs gap (invalid)
    const c = document.createElement('canvas'); c.width = 150; c.height = 70; const x = c.getContext('2d'); x.fillStyle = '#4a4b50'; x.fillRect(0, 0, 150, 70);
    for (let r = 0; r < 5; r++) for (let y = 0; y < 4; y++) { const on = valid ? (r < 3 && (y === 0 || (y === 1 && r === 1) || (y === 2 && r < 2))) : ((r === 0 || r === 1 || r === 3) && y < 2); x.fillStyle = on ? '#ffc83d' : '#6b6c72'; x.beginPath(); x.arc(15 + r * 30, 9 + y * 17, 6.5, 0, 7); x.fill(); }
    c.style.cssText = 'width:150px;height:70px;border-radius:4px'; return c;
  }
  function payPage() {
    const c = WB.cfg, d = document.createElement('div'); d.className = 'pay';
    d.innerHTML = '<div class="pay-t">Symbol Payout Values</div>';
    const cell = (id, label, vals) => { const e = document.createElement('div'); e.className = 'pcell'; e.appendChild(thumb(id));
      const v = document.createElement('div'); v.className = 'pv'; if (label) v.innerHTML = `<em>${label}</em>`; else v.innerHTML = [5, 4, 3].map((n, i) => `<div><span>${n}</span><b>${vals[2 - i]}</b></div>`).join(''); e.appendChild(v); return e; };
    const top = document.createElement('div'); top.className = 'pscat'; top.appendChild(cell(c.scatter, 'Scatter<br>Symbol')); d.appendChild(top);
    const grid = document.createElement('div'); grid.className = 'pgrid';
    grid.appendChild(cell(c.wild, 'Wild<br>Symbol')); grid.appendChild(cell(c.symbols[0], '', c.pay[c.symbols[0]]));
    for (let i = 1; i < c.symbols.length; i += 2) { grid.appendChild(cell(c.symbols[i], '', c.pay[c.symbols[i]])); if (c.symbols[i + 1]) grid.appendChild(cell(c.symbols[i + 1], '', c.pay[c.symbols[i + 1]])); }
    d.appendChild(grid);
    const ul = items => `<ul class="rl sm">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
    const sec = (title, inner) => { const e = document.createElement('div'); e.className = 'psec'; if (title) e.insertAdjacentHTML('beforeend', `<h3>${title}</h3>`); if (typeof inner === 'string') e.insertAdjacentHTML('beforeend', inner); else e.appendChild(inner); return e; };
    const cnv = (w, h, draw) => { const k = document.createElement('canvas'); k.width = w; k.height = h; k.className = 'pimg'; draw(k.getContext('2d')); return k; };
    const wrap = (...nodes) => { const e = document.createElement('div'); nodes.forEach(n => typeof n === 'string' ? e.insertAdjacentHTML('beforeend', n) : e.appendChild(n)); return e; };
    d.appendChild(sec('', ul(['Wild symbol substitutes for all symbols except Scatter symbol.', 'Gold framed symbols appear on reels 2, 3 and 4 only.'])));
    // Gold framed symbols
    const goldImg = cnv(500, 110, x => { x.fillStyle = '#3a0c1c'; x.fillRect(0, 0, 500, 110); ['P4', 'K', 'T', 'J', 'A'].forEach((id, i) => WB.skin.drawSymbol(x, id, i * 100, 5, 100, i > 0 && i < 4, 0)); });
    d.appendChild(sec('Gold Framed Symbols', wrap(goldImg, ul(['During any spin, some symbols (except Wild and Scatter) on reels 2, 3 and/or 4 may appear with a gold frame.', 'After a gold framed symbol wins, it turns into a Wild in the same place. The Wild stays on the board for the next cascade.', 'Wild spread: after the symbols drop, a Wild on the board may turn 1 or 2 other symbols (not Scatter) into Wilds in place, before the next win is checked.']))));
    // Multiplier
    const mImg = cnv(512, 230, x => { x.scale(1, 1); WB.skin.plate.draw(x, { vals: ['x5', 'x6', 'x7'], old: ['x5', 'x6', 'x7'], p: 1, glow: 1, fs: false }, 0); });
    d.appendChild(sec('Multiplier', wrap(mImg, ul(['At the start of any main-game spin, the win multiplier is x1.', 'During any spin, if there are one or more winning symbols, after the wins are paid and the new symbols have dropped down, the win multiplier increases by 1.']))));
    // Free spins
    const fImg = cnv(500, 120, x => { x.fillStyle = '#3a0c1c'; x.fillRect(0, 0, 500, 120); [0, 1, 2].forEach(i => WB.skin.drawSymbol(x, c.scatter, 40 + i * 120, 10, 100, false, 0)); x.fillStyle = '#ffc83d'; x.font = 'bold 40px system-ui'; x.textAlign = 'left'; x.fillText('= 12', 425, 75); });
    d.appendChild(sec('Free Spins Feature', wrap(fImg, ul(['3 Scatter symbols appearing anywhere trigger the Free Spins feature with 12 free spins. Each additional Scatter symbol adds 2 more free spins.', 'During Free Spins, all symbols on reel 3 (except Wild and Scatter) appear gold framed.', 'At the start of Free Spins the win multiplier is x1. During any free spin, if there are one or more winning symbols, after the wins are paid and the new symbols have dropped down, the win multiplier increases by 1.', 'Free spins can be retriggered.']))));
    // 1,024 ways
    const pair = document.createElement('div'); pair.className = 'pw-pair'; const ok = document.createElement('i'); ok.textContent = '✓'; ok.className = 'ok'; const no = document.createElement('i'); no.textContent = '✕'; no.className = 'no'; pair.append(miniGrid(true), ok, miniGrid(false), no);
    const ex = document.createElement('div'); ex.className = 'pw-total'; ex.innerHTML = `<div class="q">?</div><div class="tv"><div><span>5</span><b>500</b></div><div><span>4</span><b>100</b></div><div><span>3</span><b>10</b></div></div><div class="tw">Total Winnings in this example:<br><b>10 x 6 = 60</b></div>`;
    d.appendChild(sec('1,024 Ways', wrap(ul(['Bet ways win if the winning symbols are in succession from the leftmost reel to the right.']), pair,
      ul(['The number of winning bet ways for each symbol is calculated by multiplying the number of adjacent winning symbols on each reel, from the leftmost reel to the right.']),
      '<div class="pw-ex">From the example above:<br><b>1 x 3 x 2 = 6</b></div>', ul(['The winning symbol payout is multiplied by the number of winning bet ways.']), ex,
      ul(['After the payout of every round, all winning symbols explode and the symbols above them drop down for a new round.', 'Any additional winning combination is tallied every round until no more winning combinations can be made.', 'All wins are shown in cash.']))));
    setPage('Paytable', d, true); $('ptitle').textContent = 'Paytable';
  }
  function rulesPage() {
    const T = WB.skin.title, ul = items => `<ul class="rl">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
    const ctl = (ico, name, txt) => `<div class="rc"><i>${ico}</i><div><b>${name}</b><ul class="rl"><li>${txt}</li></ul></div></div>`;
    setPage('Game Rules', `<div class="rules">
    <div class="rt">${T}</div>
    ${ul([
      `${T} is a 5-reel, 4-row slot with Wild symbol transformation and free spins with a rising multiplier.`,
      `The game uses a base bet of 20 for 1,024 ways (fixed), bet levels 1 to 10 and bet sizes from 0.05 to 25.00.`,
      `The in-game currency is ₱.`,
      `Set the Bet Size with the "Bet Size" selector.`, `Set the Bet Level with the "Bet Level" selector.`, `Set the Bet Amount with the "Bet Amount" selector.`,
      `"Cash Wallet" shows the cash available to wager.`, `"Auto Spin" plays the game automatically for the number of rounds you pick.`,
      `Winning combinations and payouts follow the "Paytable".`,
      `A bet-way win in cash equals the "Paytable" value multiplied by the bet size and bet level.`,
      `Bet ways win when the winning symbols are in succession from the leftmost reel to the right.`,
      `The number of winning bet ways for a symbol is the number of matching symbols on each of those reels, multiplied together.`,
      `The winning symbol payout is multiplied by the number of winning bet ways.`, `Simultaneous wins on different ways are added together.`,
      `After each payout the winning symbols explode and the symbols above drop down for a new round. Rounds continue until no new win can be made.`,
      `Wild substitutes for every symbol except Scatter.`,
      `Gold framed symbols can appear on reels 2, 3 and 4. After a gold framed symbol wins, it turns into a Wild in the same place.`,
      `Wild spread: after the symbols drop, a Wild on the board may turn 1 or 2 other symbols (not Scatter) into Wilds in place.`,
      `The win multiplier is x1 at the start of every main-game spin and rises by 1 after each winning round.`,
      `3 Scatters anywhere start the Free Spins feature with 12 free spins. Each extra Scatter adds 2 more spins.`,
      `In Free Spins every symbol on reel 3 (except Wild and Scatter) is gold framed. The multiplier starts at x1, rises by 1 after each winning round and carries across free spins.`,
      `Free spins can be retriggered.`])}
    <div class="rh">Button functions</div>
    ${ctl('↻', 'Spin', 'Tap to start a spin at the current bet. Tap the reels or press Space while spinning to stop them quickly.')}
    ${ctl('▣', 'Stop', 'Tap to stop Auto Spin. The number shows how many auto spins remain.')}
    ${ctl('−', 'Minus', 'Tap to lower the bet amount.')}${ctl('+', 'Plus', 'Tap to raise the bet amount.')}
    ${ctl('☺', 'User Profile', 'Tap to see your cash wallet and open the menu.')}${ctl('$', 'Bet Amount', 'Tap to open Bet Options: Bet Size, Bet Level and Max Bet.')}
    ${ctl('ϟ', 'Turbo Spin', 'Tap to turn Turbo Spin on or off. Turbo shortens the reel spin time.')}${ctl('▶', 'Auto Spin', 'Tap to choose how many spins to play automatically.')}
    ${ctl('♪', 'Sound', 'Tap to turn sound on or off.')}${ctl('▤', 'Paytable', 'Shows symbol payouts and win rules.')}${ctl('i', 'Rules', 'Shows these game rules and button functions.')}
    ${ctl('↺', 'History', 'Shows your previous spins. Tap a row for details.')}${ctl('⏻', 'Quit', 'Tap to leave the game.')}${ctl('✕', 'Close', 'Tap to return to the main game.')}
    <div class="rh">Additional information</div>
    <p class="rp">This is a design prototype with play money only. Results are generated by a seeded random number generator and the odds are an approximation, not a certified game.</p></div>`, true);
  }
  let histTab = 'Today';
  function histPage() {
    const rows = S.history; const tot = rows.reduce((a, r) => a + r.bet, 0), prof = rows.reduce((a, r) => a + r.win - r.bet, 0);
    const d = document.createElement('div'); d.innerHTML = `<div class="tabs">${['Today', 'Last 7 day(s)', 'Custom'].map(t => `<div class="${t === histTab ? 'on' : ''}" data-t="${t}">${t}</div>`).join('')}</div>`;
    d.querySelectorAll('.tabs div').forEach(t => t.onclick = () => { histTab = t.dataset.t; histPage(); });
    if (histTab === 'Custom') d.insertAdjacentHTML('beforeend', '<p style="text-align:center;opacity:.6;margin-top:40px">Date picker is not part of this prototype.</p>');
    else { d.insertAdjacentHTML('beforeend', `<div class="hrow" style="color:#8a8d93;cursor:default"><span>Time</span><span>Transaction</span><span>Bet</span><span class="p">Profit</span><span></span></div>`);
      rows.forEach((r, i) => { const p = r.win - r.bet, el = document.createElement('div'); el.className = 'hrow'; el.innerHTML = `<span>${r.ts.toTimeString().slice(0, 8)}<br>${r.ts.toLocaleDateString('en-GB').slice(0, 5)}</span><span>${r.id}${r.fs ? `<br><b style="color:#59ff8a">FS ${r.fs}</b>` : ''}</span><span class="pos">${cur}${fmt(r.bet)}</span><span class="p ${p < 0 ? 'neg' : 'pos'}">${p < 0 ? '-' : ''}${cur}${fmt(Math.abs(p))}</span><span>›</span>`; el.onclick = () => detail(r); d.appendChild(el); });
      d.insertAdjacentHTML('beforeend', `<div class="hfoot"><span>Total ${rows.length} Record(s)</span><span>${cur}${fmt(tot)}</span><span class="${prof < 0 ? 'neg' : 'pos'}">${prof < 0 ? '-' : ''}${cur}${fmt(Math.abs(prof))}</span></div>`); }
    setPage('Game History', d, true);
  }
  function detail(r) {
    const d = document.createElement('div'); d.className = 'det'; const p = r.win - r.bet;
    d.innerHTML = `<div style="font-size:12px;color:#aaa">${r.ts.toLocaleString('en-GB')}</div><div class="hrow" style="grid-template-columns:1fr 1fr 1fr;cursor:default;text-align:left"><span>Transaction<br>${r.id}</span><span>Bet<br><b>${cur}${fmt(r.bet)}</b></span><span>Profit<br><b class="${p < 0 ? 'neg' : 'pos'}">${cur}${fmt(p)}</b></span></div><div style="font-size:12px;color:#8a8d93">Balance ${cur}${fmt(r.bal)} · Bet Size ${r.size} · Bet Level ${r.level}</div>`;
    const c = document.createElement('canvas'); c.width = 500; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#3a0c1c'; x.fillRect(0, 0, 500, 400);
    r.grid.forEach((col, ri) => col.forEach((cell, y) => WB.skin.drawSymbol(x, cell.sym, ri * 100, y * 100, 100, cell.gold, 0))); d.appendChild(c);
    d.insertAdjacentHTML('beforeend', `<h4>Payout</h4><div style="color:#8a8d93">Win Multiplier x${r.mult}</div>`); setPage('Normal Spin', d, true); $('pback').onclick = histPage;
  }
  function nav(k) {
    $('pback').onclick = () => { page.style.display = 'none'; curNav = null; [...$('mnav').children].forEach(b => b.classList.remove('on')); };
    if (k === 'sound') { WB.soundOn = !WB.soundOn; WB.bgm && WB.bgm.sync(); WB.hud(); WB.toast(WB.soundOn ? 'Sound ON' : 'Sound OFF'); return; }
    if (k === 'quit') { closeMenu(); $('splash').style.display = 'flex'; splash(); return; }
    curNav = k; [...$('mnav').children].forEach(b => b.classList.toggle('on', b.dataset.nav === k)); ({ pay: payPage, rules: rulesPage, hist: histPage })[k]();
  }
  $('mnav').onclick = e => { const b = e.target.closest('button'); if (b) nav(b.dataset.nav); };
  function closeMenu() { menu.style.display = 'none'; page.style.display = 'none'; [...$('mnav').children].forEach(b => b.classList.remove('on')); }
  // tapping the balance number or its container opens the menu / Cash Wallet; the bet number or its container opens Bet Options (never while a spin or auto spin runs)
  $('statusbar').onclick = e => { if (WB.state.busy || WB.state.auto || e.target.closest('button,#bet,#mid')) return; const rc = $('statusbar').getBoundingClientRect(), f = (e.clientX - rc.left) / rc.width; if (f < .42) $('profile').click(); else if (f > .58) openBet(); };
  $('profile').onclick = () => { if (WB.state.busy || WB.state.auto) return; WB.hud(); menu.style.display = 'block'; menu.classList.remove('anim'); void menu.offsetWidth; menu.classList.add('anim'); }; $('mclose').onclick = closeMenu;

  // ---------- Splash (loading -> GET STARTED) ----------
  function splash() {
    $('sp-go').style.display = 'none'; $('sp-load').style.display = 'block'; $('sp-fill').style.width = '0%'; $('sp-sun').style.left = '3.6%'; let p = 0;
    const L = window.WB_LOAD || { p: 1, done: true };
    const iv = setInterval(() => { p = Math.max(p, Math.round(L.p * 100)); $('sp-fill').style.width = p + '%'; $('sp-sun').style.left = (3.6 + 92.7 * p / 100) + '%'; $('sp-txt').innerHTML = '<span>Loading...</span><span class="pc">' + WB.numHTML(String(p), 26) + '<b>%</b></span>'; if (L.done && p >= 100) { clearInterval(iv); $('sp-load').style.display = 'none'; $('sp-go').style.display = 'inline-block'; } }, 100);
  }
  $('sp-go').onclick = () => { $('splash').style.display = 'none'; WB.winnersStart && WB.winnersStart(); WB.bgm && WB.bgm.start(); WB.sfx.enter ? WB.sfx.enter() : WB.sfx.fs(); }; splash();
  WB.hud();
})(window);
