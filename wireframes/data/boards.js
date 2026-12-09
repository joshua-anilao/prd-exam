/* ============================================================================
   data/boards.js — the FLOW BOARDS (one board per flow). Edit like screens.js.
   A board is a grid of phone screens taken from data/screens.js (by id), with:
     items:  { id, screen:'s02-base-game', col, row, caption, labels:{boxNo:'text'}, dim:[boxNo], ring:[boxNo], extraBoxes:[...] }
             or a note box: { id, note:'text', col, row, w }
     arrows: { n, from:'itemId:box', to:'itemId', side:'l|r|t|b', label, auto:true|false, tf:0..1, via:[[x,y]], my, mx, gy }
             'box' = box number n, or the start of the box label (for boxes without a number).
             side = which edge of the target the arrow enters. auto:true = dashed (happens by itself).
     notes:  [ [n, 'Item', 'What it does'] ... ]  (shown as the Notes table under the board)
   Positions: x = 40 + col * px ; y = 110 + row * py  (board units, phone scale S).
   ========================================================================== */
(function () {
  var S = 0.58, PW = 390 * S, PH = 690 * S, PY = PH + 40 + 96, PY2 = PH + 40 + 150;
  function cell(c, r, label, style) { return { label: label || '', x: 5 + c * 76.2, y: 174 + r * 76.2, w: 76, h: 76, kind: 'tile', style: style || 'background:rgba(255,200,60,.65);border:2px solid #d6221f;' }; }
  var HOT = 'background:rgba(255,200,60,.65);border:2px solid #d6221f;';
  var WILD = 'background:#333;color:#fff;';
  var DEF = { S: S, px: 350, py: PY, w: 1760 };
  function B(o) { for (var k in DEF) if (o[k] == null) o[k] = DEF[k]; return o; }

  window.WF_BOARDS = [

  /* ------------------------------------------------------------ 1 LOADING */
  B({ id: 'loading', title: 'Loading Flow:', sub: 'launch to the Base Game, including the load error.',
    items: [
      { id: 'a', screen: 's01-splash', col: 0, row: 0, caption: 'Splash · loading', labels: { 4: 'Loading resources [42%]' }, dim: [5] },
      { id: 'b', screen: 's01-splash', col: 1, row: 0, caption: 'Splash · ready', labels: { 4: '' }, ring: [5] },
      { id: 'c', screen: 's02-base-game', col: 2, row: 0, caption: 'Base Game · idle' },
      { id: 'd', screen: 's15-load-error', col: 0, row: 1, caption: 'Load error' },
      { id: 'e', note: 'If the server reports an unfinished round, the game opens “Welcome back” (Disconnection Flow, resume) instead of the idle Base Game.', col: 3, row: 0, w: 260 }
    ],
    arrows: [
      { from: 'a:3', to: 'b', side: 'l', auto: true, label: '100% loaded' },
      { n: 1, from: 'b:5', to: 'c', side: 'l', label: 'GET STARTED' },
      { n: 2, from: 'a:3', to: 'd', side: 't', auto: true, label: 'Load fails', tf: .5 },
      { n: 3, from: 'd:3', to: 'a', side: 'b', label: 'Retry', tf: .3 },
      { from: 'c:16', to: 'e', side: 'l', auto: true, label: 'Open round on server', tf: .5 }
    ],
    notes: [
      [1, 'GET STARTED', 'Appears only at 100% and after the session check passes. First tap also unlocks sound. Opens the Base Game.'],
      [2, 'Load error', 'Assets or the session check failed. Shows an error code (L-201 load, S session, N network) for support.'],
      [3, 'Retry', 'Restarts loading. Back to lobby leaves the game for the operator lobby.']
    ] }),

  /* ------------------------------------------------------------ 2 WINDOW NAVIGATION */
  B({ id: 'window-nav', py: PH + 40 + 150, title: 'Window Navigation Flow:', sub: 'Menu, Paytable, Rules, History, Bet Options, Auto Spin, Cash Wallet and the symbol popup.',
    items: [
      { id: 'sym', screen: 's17-symbol-popup', col: 0, row: 0, caption: 'Symbol popup (stays open)' },
      { id: 'g', screen: 's02-base-game', col: 1, row: 0, caption: 'Base Game · idle', ring: [7, 9, 13, 18] },
      { id: 'bet', screen: 's07-bet-options', col: 2, row: 0, caption: 'Bet Options', ring: [10] },
      { id: 'auto', screen: 's08-auto-spin', col: 3, row: 0, caption: 'Auto Spin', ring: [5] },
      { id: 'ga', screen: 's02b-auto-spinning', col: 4, row: 0, caption: 'Base Game · auto spinning' },
      { id: 'spl', screen: 's01-splash', col: 0, row: 1, caption: 'Splash (game reloads)' },
      { id: 'menu', screen: 's03-menu', col: 1, row: 1, caption: 'Menu · Cash Wallet', ring: ['Paytable', 'Rules', 'History', 'Quit'] },
      { id: 'pay', screen: 's04-paytable', col: 2, row: 1, caption: 'Paytable' },
      { id: 'rul', screen: 's05-rules', col: 3, row: 1, caption: 'Game Rules' },
      { id: 'his', screen: 's06-history', col: 4, row: 1, caption: 'Game History', ring: [4] },
      { id: 'det', screen: 's06b-spin-detail', col: 4, row: 2, caption: 'Spin Detail' }
    ],
    arrows: [
      { n: 1, from: 'g:7', to: 'sym', side: 'r', label: 'Tap symbol' },
      { n: 2, from: 'g:9', to: 'menu', side: 't', label: 'Profile / balance', gy: 30, tf: .85 },
      { n: 3, from: 'g:13', to: 'bet', side: 'l', label: '$ / bet' },
      { n: 4, from: 'g:18', to: 'auto', side: 'b', label: 'Auto', my: 110 + 40 + PH + 20, tf: .3 },
      { n: 5, from: 'auto:5', to: 'ga', side: 'l', label: 'Start' },
      { n: 6, from: 'menu:Paytable', to: 'pay', side: 'b', label: 'Paytable', tf: .12, my: 110 + PY2 + 40 + PH + 18 },
      { n: 7, from: 'menu:Rules', to: 'rul', side: 'b', label: 'Rules', tf: .12, my: 110 + PY2 + 40 + PH + 44 },
      { n: 8, from: 'menu:History', to: 'his', side: 'b', label: 'History', tf: .12, my: 110 + PY2 + 40 + PH + 70 },
      { n: 9, from: 'menu:Quit', to: 'spl', side: 'b', label: 'Quit', tf: .5, my: 110 + PY2 + 40 + PH + 96 },
      { n: 10, from: 'his:4', to: 'det', side: 't', label: 'Tap a row', tf: .7, gy: 40 }
    ],
    notes: [
      [1, 'Symbol popup', 'Tap a symbol on the reels: its pay table opens on top of it and stays open until the next tap or a spin.'],
      [2, 'Menu', 'Profile button or the balance opens the Menu with Cash Wallet. Close (X) returns to the Base Game. Back on any page returns to the Menu home.'],
      [3, 'Bet Options', 'Bet Size, Bet Level and Bet Amount wheels. Confirm saves; X or tapping outside closes without saving. Not available while spinning.'],
      [4, 'Auto Spin', 'Opens the count sheet (10 / 30 / 50 / 80 / 1000).'],
      [5, 'Start', 'Closes the sheet and starts auto spinning; Spin becomes Stop with the count.'],
      [6, 'Paytable', 'Symbol pays for the current bet and feature rules. Nav bar stays on every page.'],
      [7, 'Rules', 'Rules, RTP, bet range, max win and legal text.'],
      [8, 'History', 'Past rounds: today, last 7 days, custom.'],
      [9, 'Quit', 'Returns to the Splash and reloads the game.'],
      [10, 'Spin Detail', 'Tap a row for the full round: ID, bet, profit and the final grid.']
    ] }),

  /* ------------------------------------------------------------ 3 GAME */
  B({ id: 'game', title: 'Game Flow:', sub: 'one paid spin and the cascade, step by step.',
    items: [
      { id: 'a', screen: 's02-base-game', col: 0, row: 0, caption: 'Base Game · idle', ring: [16] },
      { id: 'b', screen: 's02-base-game', col: 1, row: 0, caption: 'Spinning', labels: { 6: 'THE MULTIPLIER GROWS WITH EVERY WIN!', 7: 'REELS SPINNING' }, dim: [15, 17, 18, 13, 8] },
      { id: 'c', screen: 's02-base-game', col: 2, row: 0, caption: 'Round end', labels: { 6: 'TOTAL WIN 16.80', 11: 'WIN 16.80', 4: 'PRIZE WHEEL x3' } },
      { id: 'd', screen: 's12-win-overlay', col: 3, row: 0, caption: 'Win ≥ 20× bet' },
      { id: 'n1', note: 'Winners strip (S19): a message about another player’s win slides in every 22–48 s. Host (S20) and prize wheel (S21) react at every step.', col: 4, row: 0, w: 260 },
      { id: 's1', screen: 's02-base-game', col: 0, row: 1, caption: 'Step 1 · Win found (x1)', labels: { 6: 'WIN 4.20', 4: 'PRIZE WHEEL x1' }, extraBoxes: [cell(0, 1, 'W'), cell(1, 1, 'W'), cell(2, 1, 'W')] },
      { id: 's2', screen: 's02-base-game', col: 1, row: 1, caption: 'Step 2 · Symbols explode', labels: { 6: 'WIN 4.20', 4: 'PRIZE WHEEL x2' }, extraBoxes: [cell(0, 1, 'POP', 'background:#fff;border:2px dashed #d6221f;'), cell(1, 1, 'POP', 'background:#fff;border:2px dashed #d6221f;'), cell(2, 1, 'POP', 'background:#fff;border:2px dashed #d6221f;')] },
      { id: 's3', screen: 's02-base-game', col: 2, row: 1, caption: 'Step 3 · Drop and Wild Spread', labels: { 6: 'WIN 4.20', 4: 'PRIZE WHEEL x2' }, extraBoxes: [cell(0, 1, '', 'background:#cfe0ff;border:2px solid #2f6fed;'), cell(1, 1, '', 'background:#cfe0ff;border:2px solid #2f6fed;'), cell(2, 1, '', 'background:#cfe0ff;border:2px solid #2f6fed;'), cell(3, 2, 'WILD', WILD)] },
      { id: 's4', screen: 's02-base-game', col: 3, row: 1, caption: 'Step 4 · New check', labels: { 6: 'WIN 16.80', 4: 'PRIZE WHEEL x3' }, extraBoxes: [cell(2, 1, 'W'), cell(3, 1, 'W'), cell(3, 2, 'WILD', WILD)] }
    ],
    frames: [{ x: 25, y: 110 + PY - 12, w: 1330 + 20, h: PY - 56, label: 'Cascade · one spin, step by step (steps 1–4)' }],
    arrows: [
      { n: 1, from: 'a:16', to: 'b', side: 'l', label: 'SPIN' },
      { from: 'b:7', to: 'c', side: 'l', auto: true, label: 'Reels stop, cascades end' },
      { from: 'c:6', to: 'd', side: 'l', auto: true, label: 'Win ≥ 20× bet' },
      { n: 2, from: 'c:16', to: 'a', side: 'b', label: 'Next spin', my: 110 + 40 + PH + 20, tf: .5, auto: true },
      { from: 's1:7', to: 's2', side: 'l', auto: true, label: 'Win pays' },
      { from: 's2:7', to: 's3', side: 'l', auto: true, label: 'Symbols drop' },
      { from: 's3:7', to: 's4', side: 'l', auto: true, label: 'New check' }
    ],
    notes: [
      [1, 'SPIN', 'Takes the bet; reels spin top to bottom. Tap the reels to stop quickly. The prize wheel resets to x1 at the start of every spin.'],
      [2, 'Next spin', 'Banner shows TOTAL WIN until the next spin. Balance rises by the total win at round end.'],
      ['a', 'Step 1', 'Left-to-right ways win on 3+ reels. Gold-framed symbols that win turn Wild.'],
      ['b', 'Step 2', 'Winning symbols explode. The prize wheel steps +1; the host tosses the multiplier note onto the win amount.'],
      ['c', 'Step 3', 'Symbols above drop. Wild Spread: after a drop a Wild can convert 1–2 other symbols to Wild.'],
      ['d', 'Step 4', 'The new grid is checked. A new win repeats steps 1–4 with the higher multiplier; no win ends the round.']
    ] }),

  /* ------------------------------------------------------------ 4 SCATTER & WIN */
  B({ id: 'scatter-win', title: 'Scatter & Win Flow:', sub: 'Free Spins, retrigger, Buy Bonus, Big / Mega / Super Mega wins and the total.',
    items: [
      { id: 'a', screen: 's02-base-game', col: 0, row: 0, caption: 'Base Game · 3 Scatters land', ring: [8], extraBoxes: [cell(0, 0, 'SCATTER'), cell(2, 2, 'SCATTER'), cell(4, 1, 'SCATTER')] },
      { id: 'b', screen: 's09-fs-intro', col: 1, row: 0, caption: 'Free Spins Won', ring: [6] },
      { id: 'c', screen: 's10-free-spins', col: 2, row: 0, caption: 'Free Spins' },
      { id: 'd', screen: 's11-retrigger', col: 3, row: 0, caption: 'Retrigger (+12)' },
      { id: 'e', screen: 's16-buy-bonus', col: 1, row: 1, caption: 'Buy Bonus', ring: [9] },
      { id: 'f', screen: 's12-win-overlay', col: 3, row: 1, caption: 'Big / Mega / Super Mega', labels: { 1: 'BIG WIN' } },
      { id: 'g', screen: 's13-fs-total', col: 2, row: 1, caption: 'You Have Won', ring: [4] },
      { id: 'h', screen: 's02-base-game', col: 2, row: 2, caption: 'Base Game · credited' }
    ],
    arrows: [
      { from: 'a:7', to: 'b', side: 'l', auto: true, label: '3+ Scatters glow 1.7 s' },
      { n: 1, from: 'b:6', to: 'c', side: 'l', label: 'TAP TO START' },
      { from: 'c:4', to: 'd', side: 'l', auto: true, label: 'Extra Scatters' },
      { n: 2, from: 'a:8', to: 'e', side: 't', label: 'BUY BONUS', gy: 26, tf: .15 },
      { n: 3, from: 'e:9', to: 'b', side: 'b', label: 'Buy & Play', tf: .5, my: 110 + 40 + PH + 40 },
      { from: 'c:2', to: 'f', side: 't', auto: true, label: 'Win ≥ 20× bet', gy: 26, tf: .5 },
      { from: 'c:4', to: 'g', side: 't', auto: true, label: 'Spins reach 0', gy: 22, tf: .5 },
      { n: 4, from: 'g:4', to: 'h', side: 't', label: 'COLLECT', gy: 26 }
    ],
    notes: [
      [1, 'TAP TO START', '3 Scatters = 12 free spins, +2 per extra Scatter. Reel 3 is all gold; the multiplier never resets inside the feature.'],
      [2, 'BUY BONUS', 'Opens the dialog: bet, quantity 1–10, price 68× bet.'],
      [3, 'Buy & Play', 'Pays, closes the dialog and lands 3 Scatters, then the normal Free Spins flow starts.'],
      ['a', 'Retrigger', '3+ Scatters inside the feature award +12 (+2 per extra); the counter counts up, then play continues.'],
      ['b', 'Win overlay', 'BIG ≥ 20×, MEGA ≥ 35×, SUPER MEGA ≥ 50× bet. Tap anywhere to close; auto-closes in Auto Spin and Free Spins.'],
      [4, 'COLLECT', 'Appears after the count-up. The win is already credited; returns to the Base Game.']
    ] }),

  /* ------------------------------------------------------------ 5 DISCONNECTION */
  B({ id: 'disconnect', title: 'Disconnection Flow:', sub: 'connection lost, reconnecting and resume.',
    items: [
      { id: 'a', screen: 's02-base-game', col: 0, row: 0, caption: 'Playing' },
      { id: 'b', screen: 's14-connection', col: 1, row: 0, caption: 'Connection lost', ring: [4], labels: { 4: 'Retry now' } },
      { id: 'c', screen: 's14-connection', col: 2, row: 0, caption: 'Reconnecting…', labels: { 1: '⟳', 2: 'Reconnecting…', 3: 'Please wait', 4: 'Retry now' }, dim: [4] },
      { id: 'd', screen: 's14-connection', col: 3, row: 0, caption: 'Welcome back', labels: { 1: '✓', 2: 'Welcome back', 3: 'Your round is saved', 4: 'RESUME' }, ring: [4] },
      { id: 'e', screen: 's14-connection', col: 2, row: 1, caption: 'Unable to reconnect', labels: { 1: '×', 2: 'Unable to reconnect', 3: 'Check your connection', 4: 'Try again' }, ring: [4] },
      { id: 'f', note: 'Back to lobby leaves the game; the round stays saved on the server.', col: 1, row: 1, w: 220 },
      { id: 'g', screen: 's02-base-game', col: 3, row: 1, caption: 'Round resumed' }
    ],
    arrows: [
      { from: 'a:16', to: 'b', side: 'l', auto: true, label: 'Connection drops' },
      { n: 1, from: 'b:4', to: 'c', side: 'l', label: 'Retry now', },
      { from: 'c:3', to: 'd', side: 'l', auto: true, label: 'Connected' },
      { from: 'c:3', to: 'e', side: 't', auto: true, label: '5 tries fail', gy: 30, tf: .3, sx: -45 },
      { n: 2, from: 'e:4', to: 'c', side: 'b', label: 'Try again', tf: .8, my: 110 + 40 + PH + 20, sx: 45 },
      { n: 3, from: 'e:5', to: 'f', side: 'r', label: 'Back to lobby' },
      { n: 4, from: 'd:4', to: 'g', side: 't', label: 'RESUME', gy: 30, tf: .5 }
    ],
    notes: [
      [1, 'Retry now', 'Auto-retry runs every 5 s, up to 5 attempts; “Retry now” tries at once.'],
      [2, 'Try again', 'Starts a new run of 5 attempts.'],
      [3, 'Back to lobby', 'Exits to the operator lobby; the round stays saved.'],
      [4, 'RESUME', 'Restores the saved state. A spin in flight is never re-rolled. Free Spins resume with the same spins left and multiplier.']
    ] })
  ];
})();
