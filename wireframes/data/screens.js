/* ============================================================================
   data/screens.js — THE ONLY FILE YOU NORMALLY EDIT.  Pinas-Scatter! wireframe data.
   One object per screen. Open the site tab in a browser and refresh after every save.

   COORDINATES: x, y, w, h are in game-area pixels. The game area is 390 wide x 690 high
   (the prototype stage is 512 x 906; every number here = prototype value x 0.7617).
   x = distance from the left edge, y = distance from the top edge.

   BOX kinds (look only): tile (default grey) · btn · primary (main button) · round ·
   wheel · host · reels · banner · sheet · bg · text (dashed, transparent) · sym · input · dim
   A box with a number "n" gets a red badge and matches row n of the elements table.
   A box with  to:'screen-id'  is clickable. A box with no "n" has no badge.
   LINKS: { from: boxNumber, to: 'screen-id', label: 'what the player does', auto: true|false }.
   auto:true = happens by itself (shown as a dashed orange arrow / chip).
   ========================================================================== */

/* ---- helper: bottom nav bar of the Menu pages (S3-S6). on = which item is highlighted. ---- */
function navItems(on) {
  var it = [['Sound', null], ['Paytable', 's04-paytable'], ['Rules', 's05-rules'], ['History', 's06-history'], ['Quit', 's01-splash']];
  return it.map(function (a, i) {
    return { label: a[0] + (a[0] === on ? ' ●' : ''), x: i * 78, y: 637, w: 78, h: 53, kind: a[0] === on ? 'primary' : 'btn', to: a[1] };
  });
}

/* ---- helper: the 4-line symbol list used by several screens (order A, locked by Josh) ---- */
// Highs: Golden Mic > Trophy > Cash > Gift.  Lows: A > K > Q > J > Prize Envelope.  Scatter = Wheel.  WILD = Contestant.

window.WF_FLOWS = [
  /* Flow maps on the index page. Each map lists the screens it shows; arrows are the links between them.
     Move a screen between maps by editing its list. Return links (Close / Cancel / Back) are not drawn
     unless the link has keep:true. */
  { id: 'main', title: 'Main Flow', note: 'Launch, the Base Game and every window opened from it. Close / Back returns to the screen that opened the window.',
    layout: [['s01-splash'], ['s02-base-game'], ['s03-menu', 's07-bet-options', 's08-auto-spin', 's16-buy-bonus', 's17-symbol-popup', 's18-wallet'], ['s04-paytable', 's05-rules', 's06-history', 's02b-auto-spinning'], ['s06b-spin-detail']],
    screens: ['s01-splash', 's02-base-game', 's03-menu', 's04-paytable', 's05-rules', 's06-history', 's06b-spin-detail', 's07-bet-options', 's08-auto-spin', 's02b-auto-spinning', 's16-buy-bonus', 's17-symbol-popup', 's18-wallet'] },
  { id: 'game', title: 'Game Flow', note: 'One paid spin: cascades, big-win overlay, winners notification, host and multiplier wheel reactions.',
    layout: [['s02-base-game'], ['s12-win-overlay', 's19-winners', 's20-host', 's21-wheel', 's02b-auto-spinning']],
    screens: ['s02-base-game', 's12-win-overlay', 's19-winners', 's20-host', 's21-wheel', 's02b-auto-spinning'] },
  { id: 'scatter', title: 'Scatter Flow', note: 'Free Spins: trigger (3 Scatters or Buy Bonus), intro, play, retrigger, win overlay and total.',
    layout: [['s02-base-game'], ['s16-buy-bonus', 's09-fs-intro'], ['s10-free-spins'], ['s11-retrigger', 's12-win-overlay', 's13-fs-total', 's20-host', 's21-wheel']],
    screens: ['s02-base-game', 's16-buy-bonus', 's09-fs-intro', 's10-free-spins', 's11-retrigger', 's12-win-overlay', 's13-fs-total', 's20-host', 's21-wheel'] },
  { id: 'disconnect', title: 'Disconnection Flow', note: 'Load error at launch and connection lost during play.',
    layout: [['s01-splash'], ['s15-load-error', 's02-base-game'], ['s14-connection']],
    screens: ['s01-splash', 's15-load-error', 's02-base-game', 's14-connection'] }
];

window.WF_SCREENS = [

/* ====================================================================== S1 */
{ id: 's01-splash', code: 'S1', title: 'Splash / Loading', board: 'Loading Flow',
  purpose: 'Load assets, check the session, then start the game.',
  actions: 'GET STARTED → Base Game. If the server reports an unfinished round → Welcome back (resume).',
  states: 'Loading → Ready (GET STARTED appears only at 100%) → Load error (S15).',
  rules: 'GET STARTED is the first tap and also unlocks sound (browser audio policy). Quit in the Menu returns here and reloads.',
  boxes: [
    { n: 1, label: 'DEBUG', x: 336, y: 6, w: 46, h: 14 },
    { n: 2, label: 'PINAS-SCATTER!\n(logo)', x: 45, y: 150, w: 300, h: 150, kind: 'bg' },
    { n: 3, label: 'Loading bar', x: 50, y: 470, w: 290, h: 10 },
    { n: 4, label: 'Loading resources [42%]', x: 50, y: 486, w: 290, h: 18, kind: 'text' },
    { n: 5, label: 'GET STARTED', x: 103, y: 520, w: 183, h: 35, kind: 'primary', to: 's02-base-game' }
  ],
  elements: [
    { n: 1, element: 'DEBUG button', format: 'Text “DEBUG”, 9 px', behaviour: 'Dev and QA builds only; never in production. Opens the debug panel (force features, seed).' },
    { n: 2, element: 'Game logo', format: 'Game title art “Pinas-Scatter!” with the tagline “Pinas-saya pa lalo!”.', behaviour: 'Static. Original art only; no PG Soft names or art.' },
    { n: 3, element: 'Loading bar', format: 'Bar 200 × 8 px, fills left to right', behaviour: 'Shows real asset-load progress 0–100%; never goes backwards.' },
    { n: 4, element: 'Loading text', format: '“Loading resources [42%]”: whole-number percent in square brackets, no decimals', behaviour: 'Updates with the bar; hidden at 100%.' },
    { n: 5, element: 'GET STARTED', format: 'Button 183 × 35 px, text in capitals', behaviour: 'Appears only at 100% and after the session check passes. Tap → Base Game (or Welcome back if a round is open). First tap also unlocks sound.' }
  ],
  links: [ { from: 5, to: 's02-base-game', label: 'GET STARTED' }, { to: 's15-load-error', label: 'Load fails', auto: true }, { to: 's14-connection', label: 'Open round found (Welcome back)', auto: true } ] },

/* ====================================================================== S2 */
{ id: 's02-base-game', code: 'S2', title: 'Base Game', board: 'Game Flow',
  purpose: 'Main play screen and hub for every other screen.',
  actions: '↻ → spin. ☺ → Menu. $ or bet amount → Bet Options. Auto → Auto Spin. BUY BONUS → Buy Bonus. Turbo → Turbo on/off + toast. − / + → step the bet. Trophy → toast “Not available”. Tap a symbol → paytable popup. Tap reels while spinning → quick stop. Tap the host → she waves.',
  states: 'Idle · Spinning (− + $ Auto disabled, spin dimmed) · Cascade (WIN running total in banner) · Round end (TOTAL WIN held) · Auto spinning (Stop with count) · Free Spins (counter replaces controls, S10).',
  rules: 'Spin blocked if balance < bet (toast “Insufficient balance”; auto spin stops). Multiplier x1 at every spin start, +1 after each winning drop. Status bar shows the WIN amount while the round win is above 0.',
  boxes: [
    { n: 1, label: 'DEBUG', x: 5, y: 5, w: 40, h: 20 },
    { n: 2, label: 'Trophy', x: 358, y: 4, w: 26, h: 26, kind: 'round' },
    { n: 3, label: 'Latest winners strip (S19)', x: 47, y: 4, w: 270, h: 21, kind: 'banner', to: 's19-winners' },
    { n: 4, label: 'PRIZE WHEEL\nmultiplier x1 · x2 · x3 ...', x: 6, y: 30, w: 112, h: 130, kind: 'wheel', to: 's21-wheel' },
    { n: 5, label: 'HOST\n(unnamed Pinay host)', x: 114, y: 26, w: 190, h: 142, kind: 'host', to: 's20-host' },
    { n: 6, label: 'Top banner: tips / WIN / TOTAL WIN', x: 0, y: 477, w: 390, h: 41, kind: 'banner' },
    { n: 7, label: 'REEL GRID 5 × 4\n(tap a symbol = paytable)', x: 5, y: 174, w: 381, h: 305, kind: 'reels', to: 's17-symbol-popup' },
    { n: 8, label: 'BUY\nBONUS', x: 309, y: 101, w: 75, h: 75, kind: 'btn', to: 's16-buy-bonus' },
    { n: 9, label: '☺', x: 6, y: 524, w: 26, h: 26, kind: 'round', to: 's03-menu' },
    { n: 10, label: 'Balance ₱1,000.00', x: 34, y: 523, w: 120, h: 27, to: 's18-wallet' },
    { n: 11, label: 'WIN', x: 154, y: 521, w: 82, h: 30 },
    { n: 12, label: 'Bet ₱5.00', x: 236, y: 523, w: 120, h: 27, to: 's07-bet-options' },
    { n: 13, label: '$', x: 358, y: 524, w: 26, h: 26, kind: 'round', to: 's07-bet-options' },
    { n: 14, label: 'Turbo', x: 23, y: 608, w: 41, h: 41, kind: 'round' },
    { n: 15, label: '−', x: 90, y: 608, w: 41, h: 41, kind: 'round' },
    { n: 16, label: 'SPIN', x: 152, y: 590, w: 85, h: 85, kind: 'primary round' },
    { n: 17, label: '+', x: 259, y: 608, w: 41, h: 41, kind: 'round' },
    { n: 18, label: 'Auto', x: 324, y: 608, w: 41, h: 41, kind: 'round', to: 's08-auto-spin' }
  ],
  elements: [
    { n: 1, element: 'DEBUG button', format: 'Text “DEBUG”', behaviour: 'Dev and QA builds only.' },
    { n: 2, element: 'Trophy', format: 'Round icon button 34 × 34 px', behaviour: 'Tap → toast “Not available” (1.4 s). Reserved for a future feature.' },
    { n: 3, element: 'Latest winners strip', format: 'One line at the very top, between the Trophy and the top-right corner. Example: “*******abcd has won 36X bonus of 180.00 !”', behaviour: 'Slides in from above, holds 4.5 s, slides out. Details in S19.' },
    { n: 4, element: 'Prize wheel (multiplier)', format: 'Game-show prize wheel, left of the host. Shows the multiplier as previous (small), current (large), next (small): “x” + whole number, x1, x2 … no upper cap. The segment before x1 shows “∞”. Full behaviour in S21.', behaviour: 'x1 at the start of every base spin; rolls one step after each winning drop (380 ms) and the host spins it by hand. Resets to x1 with a spin-back (520 ms). Does not reset inside Free Spins.' },
    { n: 5, element: 'Host', format: 'Unnamed female Pinay game-show host, right of the wheel. Speech bubble above her.', behaviour: 'Reacts to spins, wins, multiplier steps, big wins and taps. Full state machine and triggers in S20.' },
    { n: 6, element: 'Top banner', format: 'One line, capitals, 16 px bold. Tips (4, in a loop) or “WIN 4.20” / “TOTAL WIN 16.80”: amount with 2 decimals, no ₱ sign', behaviour: 'See Notifications · Base Game in the PRD.' },
    { n: 7, element: 'Reel grid', format: '5 reels × 4 rows = 20 symbols; cell 68 × 68 px, 5 px gap', behaviour: 'Symbols: 4 high, 5 low, Wild (Contestant), Scatter (Wheel). Gold frame only on reels 2–4. Tap a symbol → paytable popup (S17). Tap while spinning = quick stop.' },
    { n: 8, element: 'BUY BONUS', format: 'Square button in the top area, bottom right (75 × 75 px), under the winners strip, beside the host', behaviour: 'Tap → Buy Bonus dialog (S16). Disabled while spinning, in Auto Spin and in Free Spins.' },
    { n: 9, element: 'Profile button', format: 'Round icon 26 × 26 px', behaviour: 'Tap → Menu. Disabled while a round is running.' },
    { n: 10, element: 'Balance', format: '₱ + thousands separator + 2 decimals (₱1,000.00), left-aligned, 14 px bold', behaviour: 'Tap the balance (left 42% of the status bar) → Menu with Cash Wallet (S18). Drops by the bet when a spin starts; rises by the total win when the round ends. Long values shrink to fit.' },
    { n: 11, element: 'WIN slot', format: 'Empty when there is no win (the game logo sits at the top right of the screen); when the round win > 0: small “WIN” label over the amount, 2 decimals, no ₱, green', behaviour: 'Clears when the next spin starts.' },
    { n: 12, element: 'Bet amount', format: '₱ + thousands separator + 2 decimals, right-aligned', behaviour: 'Tap (right 42% of the status bar) → Bet Options (same as $). Changes only through Bet Options or − / +.' },
    { n: 13, element: 'Bet options ($)', format: 'Round icon 26 × 26 px', behaviour: 'Tap → Bet Options. Disabled while spinning or in Auto Spin.' },
    { n: 14, element: 'Turbo', format: 'Round icon 41 × 41 px; lit when on', behaviour: 'Toggle on/off; toast “Turbo Spin Enabled / Disabled”. Hidden where the market bans it.' },
    { n: 15, element: 'Bet down (−)', format: 'Round icon 41 × 41 px', behaviour: 'One step down the Bet Amount list; disabled at the minimum, while spinning, or in Auto Spin.' },
    { n: 16, element: 'Spin', format: 'Round button about 90 × 90 px, largest control; looping idle clip, sparkle clip when pressed', behaviour: 'Tap → spin. Dimmed while the round runs; becomes Stop in Auto Spin. Blocked if balance < bet (toast “Insufficient balance”).' },
    { n: 17, element: 'Bet up (+)', format: 'Round icon 41 × 41 px', behaviour: 'One step up the Bet Amount list; disabled at the maximum, while spinning, or in Auto Spin.' },
    { n: 18, element: 'Auto Spin (Auto)', format: 'Round icon 41 × 41 px', behaviour: 'Tap → Auto Spin sheet. Disabled while spinning.' }
  ],
  links: [
    { from: 9, to: 's03-menu', label: 'Profile' }, { from: 10, to: 's18-wallet', label: 'Tap balance' }, { from: 12, to: 's07-bet-options', label: 'Tap bet' }, { from: 13, to: 's07-bet-options', label: '$' },
    { from: 18, to: 's08-auto-spin', label: 'Auto' }, { from: 8, to: 's16-buy-bonus', label: 'BUY BONUS' }, { from: 7, to: 's17-symbol-popup', label: 'Tap a symbol' }, { from: 3, to: 's19-winners', label: 'Winners strip' }, { from: 4, to: 's21-wheel', label: 'Prize wheel' }, { from: 5, to: 's20-host', label: 'Host' }, { to: 's02b-auto-spinning', label: 'Auto Spin starts (S8 Start)', auto: true },
    { from: 16, to: 's09-fs-intro', label: 'Spin lands 3+ Scatters', auto: true }, { from: 16, to: 's12-win-overlay', label: 'Win ≥ 20× bet', auto: true }, { from: 16, to: 's14-connection', label: 'Connection lost', auto: true }
  ]
},

/* ====================================================================== S3 */
{ id: 's03-menu', code: 'S3', title: 'Menu (home)', board: 'Window Navigation', base: 's02-base-game',
  purpose: 'Wallet view and entry to info pages.',
  actions: 'Close (X) → Base Game. Sound → sound on/off + toast. Paytable → Paytable. Rules → Rules. History → History. Quit → Splash (reload).',
  rules: 'The nav bar stays visible on every page and highlights the open page.',
  boxes: [
    { n: 1, label: 'Dimmed game (tap = close)', x: 0, y: 0, w: 390, h: 439, kind: 'dim', to: 's02-base-game' },
    { label: '', x: 0, y: 439, w: 390, h: 198, kind: 'sheet' },
    { n: 2, label: 'Avatar', x: 166, y: 452, w: 58, h: 58, kind: 'round' },
    { n: 3, label: '✕', x: 358, y: 446, w: 26, h: 26, kind: 'round', to: 's02-base-game' },
    { n: 4, label: 'Cash Wallet\n₱1,000.00', x: 70, y: 530, w: 250, h: 54, kind: 'tile' },
    { n: 5, label: '', x: 0, y: 637, w: 390, h: 53 }
  ].concat(navItems('')),
  elements: [
    { n: 1, element: 'Dimmed game', format: 'Game behind at 45% dark overlay', behaviour: 'Tap → close the menu (same as Close (X)).' },
    { n: 2, element: 'Avatar', format: 'Round 58 px player icon', behaviour: 'Display only.' },
    { n: 3, element: 'Close (X)', format: 'Icon 26 × 26 px', behaviour: 'Tap → back to Base Game.' },
    { n: 4, element: 'Cash Wallet', format: 'Label “Cash Wallet” + amount: ₱ + thousands separator + 2 decimals (₱1,000.00)', behaviour: 'Same value as the balance; refreshed when the menu opens.' },
    { n: 5, element: 'Nav bar', format: '5 equal items (78 px): icon over label: Sound, Paytable, Rules, History, Quit', behaviour: 'Sound toggles (note icon on / cross icon off, toast). Paytable, Rules, History open a page and turn blue. Quit → Splash (reload).' }
  ],
  links: [ { from: 3, to: 's02-base-game', label: 'Close' }, { to: 's04-paytable', label: 'Paytable' }, { to: 's05-rules', label: 'Rules' }, { to: 's06-history', label: 'History' }, { to: 's01-splash', label: 'Quit', noflow: true } ] },

/* ====================================================================== S4 */
{ id: 's04-paytable', code: 'S4', title: 'Paytable', board: 'Window Navigation',
  purpose: 'Symbol pays and feature rules.',
  actions: 'Back → Menu home. Nav bar as in S3.',
  rules: 'Pay values follow the current bet. Symbol order (locked): Golden Mic > Trophy > Cash > Gift > A > K > Q > J > Prize Envelope.',
  boxes: [
    { label: '', x: 0, y: 0, w: 390, h: 46, kind: 'banner' },
    { n: 1, label: '‹', x: 6, y: 8, w: 30, h: 30, kind: 'btn', to: 's03-menu' },
    { n: 2, label: 'Paytable', x: 120, y: 12, w: 150, h: 22, kind: 'text' },
    { n: 3, label: 'Symbol Payout Values', x: 15, y: 52, w: 360, h: 20, kind: 'text' },
    { n: 4, label: 'SCATTER (Wheel)', x: 15, y: 76, w: 360, h: 40, kind: 'sym' },
    { label: 'WILD (Contestant)', x: 15, y: 122, w: 177, h: 58, kind: 'sym' },
    { label: 'GOLDEN MIC\n5·  4·  3·', x: 198, y: 122, w: 177, h: 58, kind: 'sym' },
    { label: 'TROPHY\n5·  4·  3·', x: 15, y: 186, w: 177, h: 58, kind: 'sym' },
    { label: 'CASH\n5·  4·  3·', x: 198, y: 186, w: 177, h: 58, kind: 'sym' },
    { label: 'GIFT\n5·  4·  3·', x: 15, y: 250, w: 177, h: 58, kind: 'sym' },
    { label: 'A\n5·  4·  3·', x: 198, y: 250, w: 177, h: 58, kind: 'sym' },
    { label: 'K\n5·  4·  3·', x: 15, y: 314, w: 177, h: 58, kind: 'sym' },
    { label: 'Q\n5·  4·  3·', x: 198, y: 314, w: 177, h: 58, kind: 'sym' },
    { label: 'J\n5·  4·  3·', x: 15, y: 378, w: 177, h: 58, kind: 'sym' },
    { label: 'PRIZE ENVELOPE\n5·  4·  3·', x: 198, y: 378, w: 177, h: 58, kind: 'sym' },
    { n: 5, label: 'Feature rules (scrolls):\nGold Framed Symbols · Multiplier · Free Spins · 1,024 Ways', x: 15, y: 446, w: 360, h: 180, kind: 'text' },
    { n: 6, label: '', x: 0, y: 637, w: 390, h: 53 }
  ].concat(navItems('Paytable')),
  elements: [
    { n: 1, element: 'Back', format: 'Square icon 30 × 30 px', behaviour: 'Tap → Menu home.' },
    { n: 2, element: 'Page title', format: '“Paytable”, centred', behaviour: '—' },
    { n: 3, element: 'Section heading', format: '“Symbol Payout Values”', behaviour: '—' },
    { n: 4, element: 'Symbol cards', format: '2 columns; Wild card + 9 symbols (4 high, 5 low). Each: icon + 3 lines “5 · value / 4 · value / 3 · value”. Values = cash for the current bet, 2 decimals, no ₱. Scatter (Wheel) shown above the grid.', behaviour: 'Recalculated when the bet changes.' },
    { n: 5, element: 'Feature rules', format: 'Sections: Gold Framed Symbols, Multiplier, Free Spins Feature, 1,024 Ways, with example images', behaviour: 'Page scrolls; nav bar stays fixed.' },
    { n: 6, element: 'Nav bar', format: 'Paytable item highlighted', behaviour: 'As in Menu.' }
  ],
  links: [ { from: 1, to: 's03-menu', label: 'Back' } ] },

/* ====================================================================== S5 */
{ id: 's05-rules', code: 'S5', title: 'Game Rules', board: 'Window Navigation',
  purpose: 'Full rules, button functions, RTP and legal text.',
  actions: 'Back → Menu home.',
  boxes: [
    { label: '', x: 0, y: 0, w: 390, h: 46, kind: 'banner' },
    { n: 1, label: '‹', x: 6, y: 8, w: 30, h: 30, kind: 'btn', to: 's03-menu' },
    { n: 2, label: 'PINAS-SCATTER!', x: 100, y: 12, w: 190, h: 22, kind: 'text' },
    { n: 3, label: 'Rules list (bullets, scrolls)\nRTP · bet range · max win · button functions · legal text', x: 15, y: 56, w: 360, h: 570, kind: 'text' },
    { n: 4, label: '', x: 0, y: 637, w: 390, h: 53 }
  ].concat(navItems('Rules')),
  elements: [
    { n: 1, element: 'Back', format: 'Square icon', behaviour: 'Tap → Menu home.' },
    { n: 2, element: 'Game name', format: 'Final game title, capitals: PINAS-SCATTER!', behaviour: '—' },
    { n: 3, element: 'Rules list', format: 'Bullets, 11 px; includes RTP 96.73%, bet range ₱1.00–₱5,000.00, max win 25,000×', behaviour: 'Scrolls. Must match the certified maths; legal text supplied by compliance.' },
    { n: 4, element: 'Nav bar', format: 'Rules item highlighted', behaviour: 'As in Menu.' }
  ],
  links: [ { from: 1, to: 's03-menu', label: 'Back' } ] },

/* ====================================================================== S6 */
{ id: 's06-history', code: 'S6', title: 'Game History', board: 'Window Navigation',
  purpose: 'Past rounds for the player and for disputes.',
  actions: 'Tap a row → Spin Detail (S6b). Back on History → Menu home.',
  rules: 'Custom date picker not in v0.1.',
  boxes: [
    { label: '', x: 0, y: 0, w: 390, h: 46, kind: 'banner' },
    { n: 1, label: '‹', x: 6, y: 8, w: 30, h: 30, kind: 'btn', to: 's03-menu' },
    { label: 'Game History', x: 120, y: 12, w: 150, h: 22, kind: 'text' },
    { n: 2, label: 'Today  |  Last 7 day(s)  |  Custom', x: 0, y: 50, w: 390, h: 30, kind: 'tile' },
    { n: 3, label: 'Time          Transaction          Bet          Profit', x: 6, y: 86, w: 378, h: 20, kind: 'text' },
    { label: '', x: 6, y: 110, w: 378, h: 52, kind: 'tile', to: 's06b-spin-detail' },
    { n: 4, label: '11:42:08\n08/12', x: 10, y: 114, w: 60, h: 44, kind: 'text', to: 's06b-spin-detail' },
    { n: 5, label: '2129960071…', x: 74, y: 114, w: 100, h: 22, kind: 'text', to: 's06b-spin-detail' },
    { n: 9, label: 'FS 24', x: 74, y: 138, w: 50, h: 18, kind: 'btn', to: 's06b-spin-detail' },
    { n: 6, label: '₱5.00', x: 180, y: 114, w: 80, h: 44, kind: 'text', to: 's06b-spin-detail' },
    { n: 7, label: '+₱15.80', x: 264, y: 114, w: 80, h: 44, kind: 'text', to: 's06b-spin-detail' },
    { n: 8, label: '›', x: 356, y: 124, w: 20, h: 24, kind: 'text', to: 's06b-spin-detail' },
    { label: '(more rows …)', x: 6, y: 166, w: 378, h: 52, kind: 'tile' },
    { label: '(more rows …)', x: 6, y: 222, w: 378, h: 52, kind: 'tile' },
    { n: 10, label: 'Total N Record(s) · sum of bets · sum of profit', x: 0, y: 590, w: 390, h: 44, kind: 'banner' },
    { n: 11, label: '', x: 0, y: 637, w: 390, h: 53 }
  ].concat(navItems('History')),
  elements: [
    { n: 1, element: 'Back', format: 'Square icon', behaviour: 'Tap → Menu home.' },
    { n: 2, element: 'Date tabs', format: '3 tabs: Today · Last 7 day(s) · Custom; active tab blue with underline', behaviour: 'Today is default. Custom date picker not in v0.1.' },
    { n: 3, element: 'Column header', format: 'Time · Transaction · Bet · Profit, 10 px grey', behaviour: '—' },
    { n: 4, element: 'Time', format: '24-hour HH:MM:SS (11:42:08) in the player’s device time zone; second line DD/MM (08/12)', behaviour: '—' },
    { n: 5, element: 'Transaction ID', format: '18-digit number; list shows the first 10 digits + “…”', behaviour: 'Full ID on the detail page; long-press to copy .' },
    { n: 6, element: 'Bet', format: '₱ + thousands separator + 2 decimals', behaviour: 'Total bet of the round (Free Spins add no extra bet).' },
    { n: 7, element: 'Profit', format: 'Win − bet. Sign first: “+₱15.80” (green) if > 0, “−₱1.00” (red) if < 0, “₱0.00” (no sign, grey) if 0', behaviour: 'Includes all cascades and Free Spins of the round.' },
    { n: 8, element: 'Row arrow', format: 'Chevron', behaviour: 'Whole row is tappable → Spin detail.' },
    { n: 9, element: 'Free Spins tag', format: '“FS 24” in green under the ID: number of free spins played', behaviour: 'Only on rounds that triggered Free Spins.' },
    { n: 10, element: 'Totals footer', format: '“Total N Record(s)” · sum of bets · sum of profit', behaviour: 'Covers the selected tab. Newest first, 20 rows per page, loads more on scroll; last 100 rounds kept.' },
    { n: 11, element: 'Nav bar', format: 'History item highlighted', behaviour: 'As in Menu.' }
  ],
  links: [ { from: 1, to: 's03-menu', label: 'Back' }, { to: 's06b-spin-detail', label: 'Tap a row' } ] },

{ id: 's06b-spin-detail', code: 'S6b', title: 'Spin Detail', board: 'Window Navigation',
  purpose: 'One past round in detail.',
  actions: 'Back → Game History (same tab and scroll position).',
  boxes: [
    { label: '', x: 0, y: 0, w: 390, h: 46, kind: 'banner' },
    { n: 1, label: '‹', x: 6, y: 8, w: 30, h: 30, kind: 'btn', to: 's06-history' },
    { n: 2, label: 'Normal Spin / Free Spins', x: 90, y: 12, w: 210, h: 22, kind: 'text' },
    { n: 3, label: '08/12/2026, 11:42:08', x: 90, y: 52, w: 210, h: 18, kind: 'text' },
    { n: 4, label: 'Transaction (18 digits)\nBet ₱5.00\nProfit +₱15.80', x: 15, y: 76, w: 360, h: 70, kind: 'tile' },
    { n: 5, label: 'Balance ₱1,015.80 · Bet Size 0.05 · Bet Level 1', x: 15, y: 152, w: 360, h: 20, kind: 'text' },
    { n: 6, label: 'FINAL GRID 5 × 4 (gold frames shown)', x: 15, y: 180, w: 360, h: 240, kind: 'reels' },
    { n: 7, label: 'Win Multiplier x4', x: 15, y: 430, w: 360, h: 26, kind: 'tile' },
    { label: '', x: 0, y: 637, w: 390, h: 53 }
  ].concat(navItems('History')),
  elements: [
    { n: 1, element: 'Back', format: 'Square icon', behaviour: 'Tap → Game History (same tab and scroll position).' },
    { n: 2, element: 'Page title', format: '“Normal Spin” or “Free Spins”', behaviour: 'Matches the round type.' },
    { n: 3, element: 'Date and time', format: 'DD/MM/YYYY, HH:MM:SS (24-hour)', behaviour: '—' },
    { n: 4, element: 'Summary box', format: 'Transaction (full 18 digits) · Bet · Profit (signed, as in History)', behaviour: '—' },
    { n: 5, element: 'Info line', format: '“Balance ₱1,015.80 · Bet Size 0.05 · Bet Level 1”', behaviour: '—' },
    { n: 6, element: 'Final grid', format: '5 × 4 picture of the final board, with gold frames', behaviour: 'Free Spins rounds: one page per free spin .' },
    { n: 7, element: 'Payout', format: '“Win Multiplier xN”: the multiplier reached', behaviour: '—' }
  ],
  links: [ { from: 1, to: 's06-history', label: 'Back' } ] },

/* ====================================================================== S7 */
{ id: 's07-bet-options', code: 'S7', title: 'Bet Options', board: 'Window Navigation', base: 's02-base-game',
  purpose: 'Choose bet size, bet level and total bet.',
  actions: 'Scroll any wheel → the others follow. Max Bet → highest values (still needs Confirm). Confirm → save and close. Close (X) or tap outside → close without saving.',
  rules: 'Cannot open while spinning or in auto spin.',
  boxes: [
    { n: 1, label: 'Dimmed game (tap = close)', x: 0, y: 0, w: 390, h: 283, kind: 'dim', to: 's02-base-game' },
    { label: '', x: 0, y: 283, w: 390, h: 407, kind: 'sheet' },
    { n: 2, label: 'Bet Options', x: 140, y: 295, w: 110, h: 24, kind: 'text' },
    { n: 3, label: '✕', x: 358, y: 292, w: 26, h: 26, kind: 'round', to: 's02-base-game' },
    { label: 'Bet Size · Bet Level · Base Bet · Bet Amount', x: 14, y: 340, w: 362, h: 20, kind: 'text' },
    { n: 4, label: 'Bet Size\n0.05 / 0.50 / 5.00 / 25.00', x: 14, y: 366, w: 90, h: 200 },
    { n: 5, label: 'Bet Level\n1–10', x: 105, y: 366, w: 90, h: 200 },
    { n: 6, label: 'Base Bet\n20', x: 196, y: 366, w: 90, h: 200 },
    { n: 7, label: 'Bet Amount\n₱1.00 … ₱5,000.00', x: 287, y: 366, w: 89, h: 200 },
    { n: 8, label: '', x: 14, y: 442, w: 362, h: 48, kind: 'text' },
    { n: 9, label: 'Max Bet', x: 14, y: 580, w: 110, h: 40, kind: 'btn' },
    { n: 10, label: 'Confirm', x: 134, y: 580, w: 242, h: 40, kind: 'primary', to: 's02-base-game' },
    { label: 'Balance bar (as base game)', x: 0, y: 660, w: 390, h: 30, kind: 'tile' }
  ],
  elements: [
    { n: 1, element: 'Dimmed game', format: '45% dark overlay', behaviour: 'Tap → close without saving.' },
    { n: 2, element: 'Sheet title', format: '“Bet Options”', behaviour: '—' },
    { n: 3, element: 'Close (X)', format: 'Icon 26 × 26 px', behaviour: 'Close without saving.' },
    { n: 4, element: 'Bet Size wheel', format: '₱0.05 · ₱0.50 · ₱5.00 · ₱25.00 (₱, 2 decimals)', behaviour: 'Scroll or tap; other wheels follow.' },
    { n: 5, element: 'Bet Level wheel', format: '1–10, whole numbers', behaviour: 'Scroll or tap.' },
    { n: 6, element: 'Base Bet', format: 'Fixed “20”', behaviour: 'Read only.' },
    { n: 7, element: 'Bet Amount wheel', format: 'Every unique Size × Level × 20, ₱, 2 decimals, ascending (₱1.00 … ₱5,000.00)', behaviour: 'Picking an amount sets the largest size that makes it.' },
    { n: 8, element: 'Selection band', format: 'Rounded band across all wheels; selected values bold 15 px, others 12 px grey', behaviour: 'Shows the current choice.' },
    { n: 9, element: 'Max Bet', format: 'Outline button', behaviour: 'Jumps to the highest size and level; still needs Confirm.' },
    { n: 10, element: 'Confirm', format: 'Filled button', behaviour: 'Save the bet and close; Base Game shows the new bet.' }
  ],
  links: [ { from: 10, to: 's02-base-game', label: 'Confirm' }, { from: 3, to: 's02-base-game', label: 'Close' } ] },

/* ====================================================================== S8 */
{ id: 's08-auto-spin', code: 'S8', title: 'Auto Spin', board: 'Window Navigation', base: 's02-base-game',
  purpose: 'Start a run of automatic spins.',
  actions: 'Chip → select count. Start → close and begin auto spinning. Close (X) → close.',
  states: 'Base Game: Spin button becomes Stop showing the spins left.',
  rules: 'Auto spin ends on Stop, when the count reaches 0, or when the balance is below the bet. Win overlays close by themselves during auto spin.',
  boxes: [
    { label: 'Dimmed game', x: 0, y: 0, w: 390, h: 470, kind: 'dim', to: 's02-base-game' },
    { label: '', x: 0, y: 470, w: 390, h: 220, kind: 'sheet' },
    { n: 1, label: 'Auto Spin', x: 140, y: 480, w: 110, h: 24, kind: 'text' },
    { n: 2, label: '✕', x: 358, y: 478, w: 26, h: 26, kind: 'round', to: 's02-base-game' },
    { n: 3, label: 'Number of Auto Spins', x: 14, y: 520, w: 362, h: 20, kind: 'text' },
    { n: 4, label: '10', x: 14, y: 550, w: 62, h: 38, kind: 'primary' },
    { label: '30', x: 84, y: 550, w: 62, h: 38, kind: 'btn' },
    { label: '50', x: 154, y: 550, w: 62, h: 38, kind: 'btn' },
    { label: '80', x: 224, y: 550, w: 62, h: 38, kind: 'btn' },
    { label: '1000', x: 294, y: 550, w: 82, h: 38, kind: 'btn' },
    { n: 5, label: 'Start', x: 14, y: 620, w: 362, h: 44, kind: 'primary', to: 's02b-auto-spinning' }
  ],
  elements: [
    { n: 1, element: 'Sheet title', format: '“Auto Spin”', behaviour: '—' },
    { n: 2, element: 'Close (X)', format: 'Icon', behaviour: 'Close without starting.' },
    { n: 3, element: 'Label', format: '“Number of Auto Spins”', behaviour: '—' },
    { n: 4, element: 'Count chips', format: '5 chips: 10 · 30 · 50 · 80 · 1000; selected chip filled', behaviour: 'Single select; 10 by default; remembered for the session.' },
    { n: 5, element: 'Start', format: 'Full-width filled button', behaviour: 'Close and start; Spin becomes Stop with the count. Disabled if balance < bet.' }
  ],
  links: [ { from: 5, to: 's02b-auto-spinning', label: 'Start' }, { from: 2, to: 's02-base-game', label: 'Close' } ] },

/* ====================================================================== S9 */
{ id: 's09-fs-intro', code: 'S9', title: 'Free Spins Won (intro)', board: 'Scatter & Win',
  purpose: 'Announce the feature.',
  actions: 'Tap → Free Spins (after the count lands). Starts by itself after 2.2 s (1 s in Turbo).',
  rules: 'Shown after the Scatters (Wheels) glow for 1.7 s. Sequence: white flash → art zooms in → the count slams onto the empty spot → count beats and “TAP TO START” blinks. Full-screen golden studio art with audience hands; no host. Scatter Time voice sting plays as it opens.',
  boxes: [
    { n: 5, label: 'Art: golden studio, audience hands (looping clip)', x: 0, y: 0, w: 390, h: 690, kind: 'bg' },
    { n: 1, label: 'CONGRATS', x: 60, y: 110, w: 270, h: 52, kind: 'text' },
    { n: 2, label: 'FREE GAME', x: 60, y: 168, w: 270, h: 52, kind: 'text' },
    { n: 3, label: '12\n(gold number, 150 px)', x: 95, y: 215, w: 200, h: 130, kind: 'text' },
    { n: 4, label: 'FREE SPIN', x: 70, y: 350, w: 250, h: 52, kind: 'text' },
    { n: 6, label: 'TAP TO START', x: 95, y: 620, w: 200, h: 28, kind: 'primary', to: 's10-free-spins' }
  ],
  elements: [
    { n: 1, element: 'CONGRATS', format: 'Text in the art', behaviour: 'Static.' },
    { n: 2, element: 'FREE GAME', format: 'Text in the art', behaviour: 'Static.' },
    { n: 3, element: 'Spins awarded', format: 'Gold number drawn by code from the number atlas, centre of the screen at 40.5% height, 150 px', behaviour: '12 for 3 Scatters, +2 per extra Scatter. Slams in with a coin burst, then beats.' },
    { n: 4, element: 'FREE SPIN', format: 'Text in the art', behaviour: 'Static.' },
    { n: 5, element: 'Animated background', format: 'Full-screen 5 s loop clip (start = end frame); still image if the clip cannot play', behaviour: 'Plays while the screen is open.' },
    { n: 6, element: 'TAP TO START', format: 'Blinking text near the bottom', behaviour: 'Appears when the count has landed. Tap → Free Spins; otherwise continues by itself after 2.2 s (1 s Turbo).' }
  ],
  links: [ { from: 6, to: 's10-free-spins', label: 'Tap to start' } ] },

/* ====================================================================== S10 */
{ id: 's10-free-spins', code: 'S10', title: 'Free Spins', board: 'Scatter & Win',
  purpose: 'Play the feature.',
  actions: 'None (spins play automatically); tap reels = quick stop.',
  rules: 'Counter drops by 1 as each spin starts. Multiplier starts at x1 and never resets inside the feature. No bet changes. Host and winners strip behave as in S2.',
  boxes: [
    { n: 5, label: 'Winners strip', x: 47, y: 4, w: 270, h: 21, kind: 'banner', to: 's19-winners' },
    { n: 1, label: 'PRIZE WHEEL\n(carries over)', x: 6, y: 30, w: 112, h: 130, kind: 'wheel', to: 's21-wheel' },
    { n: 6, label: 'HOST', x: 114, y: 26, w: 190, h: 142, kind: 'host', to: 's20-host' },
    { label: 'REEL GRID 5 × 4', x: 5, y: 174, w: 381, h: 305, kind: 'reels' },
    { n: 3, label: 'REEL 3\nall gold', x: 157, y: 174, w: 76, h: 305, kind: 'tile', style: 'background:rgba(240,200,80,.45);' },
    { n: 2, label: 'Top banner: tips or WIN / TOTAL WIN', x: 0, y: 477, w: 390, h: 41, kind: 'banner' },
    { label: 'Balance · WIN · Bet', x: 0, y: 521, w: 390, h: 30, kind: 'tile' },
    { n: 4, label: 'REMAINING FREE SPIN:  38', x: 27, y: 573, w: 335, h: 100, kind: 'primary' }
  ],
  elements: [
    { n: 1, element: 'Prize wheel (multiplier)', format: 'As in Base Game', behaviour: 'Carries over between free spins; never resets inside the feature.' },
    { n: 2, element: 'Top banner', format: 'Tips or WIN / TOTAL WIN', behaviour: 'Win hold 700 ms per free spin (385 ms Turbo).' },
    { n: 3, element: 'Reel 3 all gold', format: 'Every symbol on reel 3 gold-framed except Wild and Scatter', behaviour: 'The Free Spins bonus; any of them in a win becomes Wild (Contestant).' },
    { n: 4, element: 'REMAINING FREE SPIN', format: 'Label in 2 lines + whole number 38 px (1–3 digits)', behaviour: 'Replaces the control panel. Drops by 1 as each spin starts.' },
    { n: 5, element: 'Latest winners strip', format: 'Same as Base Game', behaviour: 'Keeps running during Free Spins.' },
    { n: 6, element: 'Host', format: 'Same as Base Game', behaviour: 'Same triggers as the table in S2.' }
  ],
  links: [ { to: 's11-retrigger', label: 'Extra Scatters land', auto: true }, { to: 's12-win-overlay', label: 'Single spin win ≥ 20× bet', auto: true }, { to: 's13-fs-total', label: 'Spins left reach 0', auto: true }, { from: 1, to: 's21-wheel', label: 'Prize wheel' }, { from: 6, to: 's20-host', label: 'Host' } ],
  extra: [ { title: 'Notifications · Free Spins', text: 'Every free spin repeats the Base Game banner cycle. A win shows WIN with the running total, then TOTAL WIN held for 700 ms (385 ms Turbo); a free spin with no win returns to the ticker. Extra Scatters show the retrigger badge (S11), and a win of 20× bet or more shows the win overlay (S12).' } ] },

/* ====================================================================== S11 */
{ id: 's11-retrigger', code: 'S11', title: 'Retrigger Badge', board: 'Scatter & Win', base: 's10-free-spins',
  purpose: 'Award extra free spins during the feature.',
  actions: 'None. Automatic.',
  rules: 'Spin finishes its cascades → Scatters (Wheels) glow → badge appears → counter counts up one step at a time with a tick sound → badge hides → next spin. N = 12 for 3 Scatters, +2 per extra. Badge 1.9 s (0.9 s Turbo), hide 0.4 s; count-up must finish before the badge hides. Multiplier unchanged.',
  boxes: [
    { n: 1, label: '3+ SCATTERS (Wheels)\nhighlighted on the final board', x: 5, y: 174, w: 381, h: 60, kind: 'tile', style: 'background:rgba(255,220,80,.6);' },
    { n: 2, label: '+12\nFREE SPINS WON', x: 58, y: 294, w: 274, h: 160, kind: 'primary' },
    { n: 3, label: 'REMAINING FREE SPIN: 21 → 33', x: 27, y: 573, w: 335, h: 100, kind: 'tile', style: 'outline:2px solid #d6221f;' }
  ],
  elements: [
    { n: 1, element: 'Scatters', format: '3+ Scatters (Wheels) highlighted on the final board', behaviour: 'Glow before the badge.' },
    { n: 2, element: 'Badge', format: '“+12” (plus sign + whole number) over “FREE SPINS WON”', behaviour: 'Award: 12, +2 per extra Scatter. Total time 2.4 s (1.35 s Turbo).' },
    { n: 3, element: 'Counter count-up', format: 'Whole number ticks up from current to current + award (21 → 33)', behaviour: 'Starts 500 ms after the badge; up to 12 ticks over 900 ms with a pop each.' }
  ],
  links: [ { to: 's10-free-spins', label: 'Badge hides', auto: true } ] },

/* ====================================================================== S12 */
{ id: 's12-win-overlay', code: 'S12', title: 'Win Overlay (Big / Mega / Super Mega)', board: 'Scatter & Win',
  purpose: 'Celebrate large wins on top of the game.',
  actions: 'None. The overlay closes by itself.',
  rules: 'Shown when a base round or a single free spin wins ≥ 20× bet. The game stays visible behind a 62% dark layer; the overlay is not a separate screen. Tiers: BIG ≥ 20×, MEGA ≥ 35×, SUPER MEGA ≥ 50×. The overlay starts as BIG and upgrades in place when the counted amount passes the next threshold. Each tier plays one full clip (about 5.2 s; 1.4 s in Turbo); the next tier’s clip is already loaded. It closes 0.7 s after the last clip ends (0.5 s in Turbo). No tap needed. No particles over the clip.',
  boxes: [
    { label: 'Dimmed game (62% dark)', x: 0, y: 0, w: 390, h: 690, kind: 'dim' },
    { n: 1, label: 'TIER CLIP\nhost win pose + title art\nBIG / MEGA / SUPER MEGA', x: 20, y: 90, w: 350, h: 340, kind: 'bg' },
    { n: 2, label: '', x: 21, y: 410, w: 348, h: 79, kind: 'tile' },
    { n: 3, label: '1,234.50', x: 60, y: 424, w: 270, h: 50, kind: 'text' },
    { n: 4, label: 'Play-money burst (sprites)', x: 20, y: 500, w: 350, h: 60, kind: 'text' }
  ],
  base: 's02-base-game',
  elements: [
    { n: 1, element: 'Tier clip', format: 'Full-width keyed video clip, one per tier, with a different host pose and the tier title in the art', behaviour: 'Plays once per tier segment (about 5.2 s). The tier title upgrades when the count passes 35× and 50×.' },
    { n: 2, element: 'Plaque', format: 'Blank plaque in the art; the amount is drawn on it', behaviour: 'Position per tier fixed in the clip.' },
    { n: 3, element: 'Amount', format: 'Gold number atlas, counts up from 0.00; thousands separator, 2 decimals, no ₱', behaviour: 'Counts across the tiers; final amount holds until the last clip ends.' },
    { n: 4, element: 'Play-money burst', format: 'Play-money replica bills and coins (never real currency)', behaviour: 'Bursts from the plaque when the amount lands.' }
  ],
  links: [ { to: 's02-base-game', label: 'Closes by itself', auto: true, keep: true } ] },

/* ====================================================================== S13 */
{ id: 's13-fs-total', code: 'S13', title: 'You Have Won (Free Spins Total)', board: 'Scatter & Win',
  purpose: 'Show the feature result.',
  actions: 'COLLECT / tap → Base Game.',
  rules: 'Full-screen close-up: the host zoomed in at the top, the amount plaque in the centre (52% of the height) and the prize (coin bowl and treasure chest) at the bottom. Sequence: white flash → art zooms in → plaque glows → amount pops in and counts up with a coin burst. The control to continue appears only after the count-up. If max win was reached, a “MAX WIN” banner shows afterwards.',
  boxes: [
    { n: 5, label: 'Art: host close-up, plaque, prize spill (looping clip)', x: 0, y: 0, w: 390, h: 690, kind: 'bg' },
    { n: 1, label: 'YOU HAVE WON', x: 85, y: 190, w: 220, h: 40, kind: 'text' },
    { n: 2, label: '24 FREE SPINS', x: 85, y: 250, w: 220, h: 30, kind: 'text' },
    { n: 3, label: '12,345.60', x: 55, y: 330, w: 280, h: 58, kind: 'text' },
    { n: 4, label: 'COLLECT', x: 103, y: 600, w: 183, h: 35, kind: 'primary', to: 's02-base-game' }
  ],
  elements: [
    { n: 1, element: 'Title', format: '“YOU HAVE WON” in the art', behaviour: 'Static.' },
    { n: 2, element: 'Spins played', format: '“24 FREE SPINS”: whole number incl. retriggers', behaviour: '—' },
    { n: 3, element: 'Amount', format: 'Gold numbers on the plaque (plaque centre at 52% height, 66% of the width usable); thousands separator, 2 decimals, no ₱', behaviour: 'Counts up 2.8 s (0.8 s Turbo) with a coin burst when it pops in.' },
    { n: 4, element: 'COLLECT', format: 'Button / tap anywhere', behaviour: 'Hidden until the count-up ends; tap → Base Game (already credited).' },
    { n: 5, element: 'Animated background', format: 'Full-screen loop clip; still image if the clip cannot play', behaviour: 'Plays while the screen is open. Static when reduced motion is on.' }
  ],
  links: [ { from: 4, to: 's02-base-game', label: 'COLLECT', keep: true } ] },

/* ====================================================================== S14 */
{ id: 's14-connection', code: 'S14', title: 'Connection States ', board: 'Disconnection Flow', base: 's02-base-game',
  purpose: 'Handle a dropped connection without losing the round.',
  actions: 'Retry now / Try again → Reconnecting. Back to lobby → operator lobby. RESUME → the saved state.',
  states: 'Connection lost · Reconnecting… · Unable to reconnect · Welcome back.',
  rules: 'Auto-retry every 5 s, 5 attempts. The result of a spin in flight is never re-rolled. Free Spins resume with the same spins left and multiplier.',
  boxes: [
    { label: 'Dimmed game', x: 0, y: 0, w: 390, h: 690, kind: 'dim' },
    { label: '', x: 40, y: 200, w: 310, h: 290, kind: 'sheet' },
    { n: 1, label: '!', x: 163, y: 220, w: 64, h: 64, kind: 'round' },
    { n: 2, label: 'Connection lost', x: 60, y: 295, w: 270, h: 26, kind: 'text' },
    { n: 3, label: 'Retrying in 5 s… (attempt 1 of 5)', x: 60, y: 328, w: 270, h: 50, kind: 'text' },
    { n: 4, label: 'Retry now / Try again / RESUME', x: 70, y: 400, w: 250, h: 38, kind: 'primary', to: 's02-base-game' },
    { n: 5, label: 'Back to lobby', x: 70, y: 446, w: 250, h: 32, kind: 'btn' }
  ],
  elements: [
    { n: 1, element: 'Status icon', format: 'Round 64 px: ! lost · spinner reconnecting · × failed · tick welcome back', behaviour: '—' },
    { n: 2, element: 'Title', format: 'Connection lost / Reconnecting… / Unable to reconnect / Welcome back', behaviour: '—' },
    { n: 3, element: 'Message', format: '2 lines; retry countdown “Retrying in 5 s… (attempt 1 of 5)”', behaviour: 'Countdown updates every second.' },
    { n: 4, element: 'Primary button', format: 'Retry now / Try again / RESUME', behaviour: 'Retry → Reconnecting. RESUME → saved state.' },
    { n: 5, element: 'Back to lobby', format: 'Outline button', behaviour: 'Exit to the operator lobby; round stays saved.' }
  ],
  links: [ { from: 4, to: 's02-base-game', label: 'RESUME', keep: true } ] },

/* ====================================================================== S15 */
{ id: 's15-load-error', code: 'S15', title: 'Load Error ', board: 'Loading Flow',
  purpose: 'Assets or session check failed at launch.',
  actions: 'Retry → loading again. Back to lobby → operator lobby.',
  boxes: [
    { label: 'Splash background', x: 0, y: 0, w: 390, h: 690, kind: 'bg' },
    { n: 1, label: 'Couldn’t load the game', x: 45, y: 250, w: 300, h: 34, kind: 'text' },
    { n: 2, label: 'Error code L-201', x: 95, y: 295, w: 200, h: 22, kind: 'text' },
    { n: 3, label: 'Retry', x: 103, y: 350, w: 183, h: 38, kind: 'primary', to: 's01-splash' },
    { n: 4, label: 'Back to lobby', x: 103, y: 398, w: 183, h: 34, kind: 'btn' }
  ],
  elements: [
    { n: 1, element: 'Title', format: '“Couldn’t load the game”', behaviour: '—' },
    { n: 2, element: 'Error code', format: 'Letter + dash + 3 digits (L-201); L = load, S = session, N = network', behaviour: 'Shown to support; logged in telemetry.' },
    { n: 3, element: 'Retry', format: 'Filled button', behaviour: 'Restart loading.' },
    { n: 4, element: 'Back to lobby', format: 'Outline button', behaviour: 'Exit to the operator lobby.' }
  ],
  links: [ { from: 3, to: 's01-splash', label: 'Retry', keep: true } ] },

/* ====================================================================== S16 */
{ id: 's16-buy-bonus', code: 'S16', title: 'Buy Bonus', board: 'Window Navigation', base: 's02-base-game',
  purpose: 'Buy the Free Spins feature directly instead of waiting for 3 Scatters.',
  actions: 'Bet −/+ → step through the bet list. Quantity −/+ → 1 to 10. Buy & Play → pay, close and start the free spins. ✕ (cancel) → close without buying.',
  states: 'Buy & Play is disabled (dimmed) when Total Price is more than the balance; tapping shows toast “Insufficient balance”.',
  rules: 'Price = 68 × bet. Quantity N plays N bought rounds back to back at the chosen bet. The dialog opens on the largest listed bet at or below the current bet. Not available while spinning, in Auto Spin or in Free Spins. Bet list: 0.3 / 0.5 / 1 / 2 / 5 / 10 / 20 / 50 / 100 / 200 / 500.',
  boxes: [
    { label: 'Dimmed game', x: 0, y: 0, w: 390, h: 690, kind: 'dim', to: 's02-base-game' },
    { label: '', x: 26, y: 190, w: 338, h: 330, kind: 'sheet' },
    { n: 1, label: 'Buy Bonus', x: 120, y: 200, w: 150, h: 26, kind: 'text' },
    { n: 2, label: '✕', x: 328, y: 198, w: 26, h: 26, kind: 'round', to: 's02-base-game' },
    { n: 3, label: 'Click ‘Buy & Play’ to purchase and start the free spins automatically.', x: 40, y: 236, w: 310, h: 30, kind: 'text' },
    { n: 4, label: '★ FREE SPINS', x: 150, y: 270, w: 90, h: 56, kind: 'tile' },
    { n: 5, label: 'Bet (₱)        −      5.00      +', x: 40, y: 336, w: 310, h: 32, kind: 'input' },
    { n: 6, label: 'Quantity        −      1      +', x: 40, y: 374, w: 310, h: 32, kind: 'input' },
    { n: 7, label: 'Price        ₱ 340.00', x: 40, y: 412, w: 310, h: 32, kind: 'input' },
    { n: 8, label: 'Total Price        ₱ 340.00', x: 40, y: 450, w: 310, h: 32, kind: 'input' },
    { n: 9, label: 'Buy & Play', x: 40, y: 486, w: 310, h: 28, kind: 'primary', to: 's10-free-spins' }
  ],
  elements: [
    { n: 1, element: 'Title', format: '“Buy Bonus”', behaviour: '—' },
    { n: 2, element: 'Close (cancel)', format: 'Icon 26 × 26 px', behaviour: 'Close without buying.' },
    { n: 3, element: 'Notice', format: 'One line of help text', behaviour: '—' },
    { n: 4, element: 'Feature icon', format: '“FREE SPINS” badge', behaviour: 'Display only.' },
    { n: 5, element: 'Bet stepper', format: 'Label “Bet(₱)”, − button, value (2 decimals), + button. List: 0.3, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500', behaviour: 'One step per tap; stops at the ends of the list. Price follows the bet.' },
    { n: 6, element: 'Quantity stepper', format: 'Whole number 1–10', behaviour: 'Number of bought rounds played back to back.' },
    { n: 7, element: 'Price', format: '₱ + 68 × bet, 2 decimals', behaviour: 'Price of one bought round.' },
    { n: 8, element: 'Total Price', format: '₱ + price × quantity, 2 decimals', behaviour: 'Charged when Buy & Play is tapped.' },
    { n: 9, element: 'Buy & Play', format: 'Full-width filled button', behaviour: 'Sets the bet to the chosen value, pays, closes the dialog and lands 3 Scatters (Wheels) on random reels, then the normal Free Spins flow starts (S9).' }
  ],
  links: [ { from: 9, to: 's10-free-spins', label: 'Buy & Play' }, { from: 2, to: 's02-base-game', label: 'Cancel' } ] },

/* ====================================================================== S17 */
{ id: 's17-symbol-popup', code: 'S17', title: 'Symbol Paytable Popup', board: 'Window Navigation', base: 's02-base-game',
  purpose: 'Show what one symbol pays, right where the player tapped.',
  actions: 'Tap any symbol on the reels (while no spin is running). Tap the popup, tap another symbol, or start a spin to close it.',
  rules: 'The popup stays open until the next tap, a tap on the popup itself, or a spin. The symbol in the popup sits exactly on top of the tapped one; the pay table sits beside it and flips to the other side when there is no room. Wild and Scatter show a sentence instead of a table.',
  boxes: [
    { n: 1, label: 'Symbol (on top of the tapped one)', x: 157, y: 250, w: 76, h: 76, kind: 'sym' },
    { n: 2, label: '5 · 50.00\n4 · 25.00\n3 · 10.00', x: 81, y: 250, w: 76, h: 76, kind: 'tile', to: 's02-base-game' }
  ],
  elements: [
    { n: 1, element: 'Symbol icon', format: 'Same size as a reel cell, drawn over the tapped cell', behaviour: 'Display only.' },
    { n: 2, element: 'Pay table', format: '3 lines “5 · value / 4 · value / 3 · value”: cash for the current bet, 2 decimals', behaviour: 'Tap → close. Width 152 px; 228 px with a sentence.' }
  ],
  links: [ { from: 2, to: 's02-base-game', label: 'Tap popup' } ],
  extra: [ { title: 'Text variants', cols: ['Symbol', 'Popup content'], rows: [['Scatter (Wheel)', '“3 Scatter symbols will trigger free spins.”'], ['Wild (Contestant)', '“Wild substitutes for all symbols except Scatter.”'], ['Any other symbol', 'Pay table: 5 / 4 / 3 of a kind']] } ] },

/* ====================================================================== S18 */
{ id: 's18-wallet', code: 'S18', title: 'Wallet / Status-bar taps', board: 'Window Navigation', base: 's02-base-game',
  purpose: 'Tap the balance to see the Cash Wallet; tap the bet to change it.',
  actions: 'Tap the left 42% of the status bar (balance) → Menu home with Cash Wallet (S3). Tap the right 42% (bet) → Bet Options (S7). The middle (logo / WIN) does nothing.',
  rules: 'Taps are ignored while a spin or auto spin runs. The ☺ and $ buttons do the same as the left and right zones.',
  boxes: [
    { n: 1, label: 'Balance tap zone\n(left 42%)', x: 0, y: 519, w: 164, h: 34, kind: 'tile', to: 's03-menu', style: 'outline:2px solid #d6221f;' },
    { n: 2, label: 'Dead zone (logo / WIN)', x: 164, y: 519, w: 62, h: 34, kind: 'tile' },
    { n: 3, label: 'Bet tap zone\n(right 42%)', x: 226, y: 519, w: 164, h: 34, kind: 'tile', to: 's07-bet-options', style: 'outline:2px solid #d6221f;' }
  ],
  elements: [
    { n: 1, element: 'Balance zone', format: 'Left 42% of the status bar, including the ☺ button', behaviour: 'Tap → Menu home showing Cash Wallet (S3). Cash Wallet = same amount as the balance, refreshed when the menu opens.' },
    { n: 2, element: 'Dead zone', format: 'Centre 16%: logo or WIN amount', behaviour: 'No action.' },
    { n: 3, element: 'Bet zone', format: 'Right 42% of the status bar, including the $ button', behaviour: 'Tap → Bet Options (S7).' }
  ],
  links: [ { from: 1, to: 's03-menu', label: 'Tap balance', noflow: true }, { from: 3, to: 's07-bet-options', label: 'Tap bet', noflow: true } ] },

/* ====================================================================== S19 */
{ id: 's19-winners', code: 'S19', title: 'Latest Winners Notification', board: 'Game Flow', base: 's02-base-game',
  purpose: 'Social proof: show that other players are winning right now.',
  actions: 'None. Display only; it never blocks a tap.',
  rules: 'One message at a time. Shown in Base Game and Free Spins. Names and amounts come from a server feed of real wins with masked player ids (compliance to approve). Wins shown are 20× bet and above.',
  boxes: [
    { n: 1, label: 'Winners strip', x: 47, y: 4, w: 270, h: 21, kind: 'banner', style: 'outline:2px solid #d6221f;' },
    { n: 2, label: '*******abcd', x: 52, y: 40, w: 90, h: 18, kind: 'text' },
    { n: 3, label: '36X', x: 148, y: 40, w: 50, h: 18, kind: 'text' },
    { n: 4, label: '180.00', x: 204, y: 40, w: 60, h: 18, kind: 'text' }
  ],
  elements: [
    { n: 1, element: 'Strip', format: 'Rounded dark strip at the very top, fading at both ends; 12 px bold; centred text. Text: “*******name has won 36X bonus of 180.00 !”', behaviour: 'Slides in from above (0.45 s), holds 4.5 s, slides out (0.4 s). Opacity 0 when not showing.' },
    { n: 2, element: 'Player name', format: 'Seven masked characters + the last 4–7 characters of the player id, teal', behaviour: 'Masked player id from the server.' },
    { n: 3, element: 'Multiple', format: 'Whole number + “X”, gold, 14 px bold. Shown for wins of 20X and above', behaviour: 'Real win ÷ bet.' },
    { n: 4, element: 'Amount', format: 'Thousands separator, 2 decimals, no ₱, gold. = multiple × the player’s bet', behaviour: '—' }
  ],
  extra: [ { title: 'Timing', cols: ['Event', 'When'], rows: [['First message after the game opens', '6–12 s'], ['Next messages', 'Every 22–48 s (about 1–2 per minute)'], ['Display time', '4.5 s (+0.45 s in, 0.4 s out)'], ['Tap on the strip', 'Ignored in v0.1 (taps pass through to the game)'], ['Reduced motion', 'Fade instead of slide ']] } ],
  links: [ ] }
,

/* ====================================================================== S20 */
{ id: 's20-host', code: 'S20', title: 'Host', board: 'Game Flow', base: 's02-base-game',
  purpose: 'The show host reacts to game events. Display only: she never blocks input and never delays a result.',
  actions: 'Tap the host → she waves (stays on S2).',
  states: 'Idle · Idle dance · Idle kiss · Scatter dance (Free Spins) · Cheer · Spin wheel · Bonus card · Celebrate.',
  rules: 'One state at a time. Priority: Celebrate (4) > Bonus card, Spin wheel (3) > Cheer (2) > Idle, Idle dance, Idle kiss, Scatter dance (1). Every clip starts and ends on the same waist-up pose, so any clip can follow any other without a jump. A higher state waits for the current clip’s safe frame and then interrupts it; when a clip ends she returns to the idle rotation: Idle, Idle, Idle dance, Idle, Idle kiss (Free Spins: Scatter dance, Idle, Scatter dance, Idle dance). Speech: one bubble at a time, shown 1.9 s; a new line never replaces one with more than 0.3 s left, never repeats the previous line, and comes from the localisation string table. Reduced-motion setting: keep Idle, drop Idle dance, Idle kiss, Scatter dance, drifting confetti and crowd jumps. Clip list and art are specified in the Art and Animation Spec.',
  boxes: [
    { n: 1, label: 'HOST CHARACTER\n(video clips)', x: 150, y: 40, w: 130, h: 128, kind: 'host' },
    { n: 2, label: 'Speech bubble (max 2 lines)', x: 130, y: 6, w: 170, h: 28, kind: 'tile', style: 'border-radius:10px;' },
    { n: 3, label: 'Tap area = host bounds', x: 114, y: 26, w: 190, h: 142, kind: 'text', to: 's02-base-game', style: 'outline:2px dashed #d6221f;' },
    { n: 4, label: 'Studio crowd layer (behind the reels top)', x: 0, y: 140, w: 190, h: 30, kind: 'tile' },
    { n: 5, label: '', x: 0, y: 0, w: 390, h: 172, kind: 'text', style: 'outline:1px dashed #888;pointer-events:none;align-items:flex-start;justify-content:flex-start;' }
  ],
  elements: [
    { n: 1, element: 'Host character', format: 'Pre-rendered video clips of the unnamed female Pinay host with a keyed background, touching the right edge of the prize wheel, inside the top area (about 190 × 142 px visible).', behaviour: 'Plays the state chosen by the state machine below.' },
    { n: 2, element: 'Speech bubble', format: 'Above the host, max 2 lines, localised text.', behaviour: 'Shown 1.9 s. Rules above.' },
    { n: 3, element: 'Tap area', format: 'The host bounds.', behaviour: 'Tap → Wave plus a line from the “host tap” pool. Ignored while a spin runs.' },
    { n: 4, element: 'Studio crowd layer', format: 'Audience silhouettes behind the host and wheel.', behaviour: 'Sways always; on a winning cascade some cheer; on tier wins everybody jumps.' },
    { n: 5, element: 'Confetti layer', format: 'Particle layer over the top area.', behaviour: 'Small pieces drift down over the whole stage, one every 0.9–2.7 s (fall 3–5 s); off in reduced motion.' }
  ],
  links: [ { from: 3, to: 's02-base-game', label: 'Tap host = Wave (stays on S2)', keep: true } ],
  extra: [
    { title: 'Events the host listens to', cols: ['Event', 'State', 'Speech line', 'Duration'],
      rows: [
        ['spinStart', 'Idle (no state change)', '“spin” pool, 22% chance', '—'],
        ['cascadeWin(step)', 'Cheer', '“win” pool, 35% chance (on round win)', 'Cheer clip (3 s)'],
        ['multiplierStep(value)', 'Spin wheel', '“mult” pool, 50% chance, only from x3', 'Spin clip played fast (about 1.3 s); the wheel turns after her hand touches it'],
        ['multiplierReset(previous)', 'Idle (no state change)', '“lose” pool, 45% chance, only if previous ≥ x3', 'The wheel returns to x1 by itself'],
        ['winChipOut', 'Bonus card', '—', 'Bonus clip (3 s): the card appears when her hand reaches the wheel, she shows it, then it falls onto the win amount (S21)'],
        ['roundWin', 'Idle (no state change)', '“win” pool, 35% chance', '—'],
        ['roundLose', 'Idle (no state change)', '“lose” pool, 30% chance', '—'],
        ['tierWin(BIG | MEGA | SUPER MEGA)', 'Celebrate (the win overlay plays its own host clip, S12)', 'Voice line from the audio set', 'Overlay length (S12)'],
        ['freeSpinsTrigger', 'Celebrate', '“FREE SPINS!”', 'Clip 3 s'],
        ['hostTap', 'Idle (wave variant)', '“tap” pool', 'Clip 3 s'],
        ['idle (14 s without input)', 'Idle (wave variant)', '“Tap SPIN!”', 'Repeats every 14 s of inactivity'],
        ['ambient (idle, every 8–17 s)', 'Idle', '“ambient” pool', '—']
      ] },
    { title: 'Speech pools (localisation keys; example lines)', cols: ['Pool', 'Example lines'],
      rows: [
        ['spin', 'Good luck! · Here we go! · Spin it! · Let’s see!'],
        ['win', 'Nice one! · Ka-ching! · Ayos! · That’s a win!'],
        ['lose', 'So close! · Next one! · Keep going! · Try again!'],
        ['mult', 'Multiplier up! · Keep it rolling! · Climbing! · Higher!'],
        ['tap', 'Good luck! · Ready? Spin! · Feeling lucky? · x1 is just the start! · Let’s go!'],
        ['ambient', 'Feeling lucky? · Watch the multiplier grow! · Three Scatters = Free Spins! · Wilds can spread! · Ready when you are! · Pick your bet and spin!']
      ] }
  ] },

/* ====================================================================== S21 */
{ id: 's21-wheel', code: 'S21', title: 'Multiplier Wheel', board: 'Game Flow', base: 's02-base-game',
  purpose: 'Shows the current win multiplier as a game-show prize wheel.',
  actions: 'None. Display only.',
  states: 'Idle at x1 · Stepping up · Spinning back to x1 · Free Spins colour scheme.',
  rules: 'The value comes from the server round result (multiplierSteps[]); the client never calculates it. Base game: x1 at the start of every paid spin, +1 per winning cascade, no cap; if the previous spin ended above x1 the wheel spins back to x1 at the next spin start. Free Spins: x1 at feature start, +1 per winning cascade, never resets between free spins, returns to x1 when the feature ends; Free Spins colour scheme while active. Each step: the wheel turns one segment to the new value (about 0.4 s), the pointer glows, a tick sound plays; the multiplier note slides out and the host tosses it onto the win amount (S20) before the win counts up. Turbo shortens the waits, never skips a step.',
  boxes: [
    { n: 1, label: 'WHEEL DISC\n30° segments\n… ∞ · x1 · x2 · x3 …', x: 14, y: 36, w: 122, h: 122, kind: 'wheel' },
    { n: 2, label: 'Pointer', x: 128, y: 86, w: 28, h: 20, kind: 'tile' },
    { n: 3, label: 'Bulb ring (24 bulbs)', x: 8, y: 30, w: 134, h: 134, kind: 'text', style: 'border-radius:50%;outline:2px dashed #d6221f;' },
    { n: 4, label: 'Hub', x: 62, y: 84, w: 26, h: 26, kind: 'round' },
    { n: 5, label: 'Multiplier note (slides out on a win)', x: 160, y: 120, w: 110, h: 34, kind: 'tile' }
  ],
  elements: [
    { n: 1, element: 'Wheel disc', format: '30° segments, labels “x” + whole number (x1, x2 …); the segment before x1 shows “∞”.', behaviour: 'Turns one segment per winning cascade.' },
    { n: 2, element: 'Pointer', format: 'On the right edge of the wheel; marks the current value.', behaviour: 'Glows on every step.' },
    { n: 3, element: 'Bulb ring', format: '24 bulbs around the rim.', behaviour: 'Chase animation while idle; faster on a step and during Free Spins.' },
    { n: 4, element: 'Hub', format: 'Centre cap.', behaviour: 'Static.' },
    { n: 5, element: 'Multiplier note', format: 'Paper note showing the new multiplier.', behaviour: 'Slides out of the pointer on a winning cascade; the host (S20) tosses it onto the win amount.' }
  ],
  links: [ { to: 's20-host', label: 'Host reacts (S20)', auto: true } ] }

];

/* ---- S2b = S2 in the Auto Spinning state. Built from S2 so layout edits to S2 carry over; override anything below. ---- */
(function () {
  var s2 = window.WF_SCREENS.filter(function (s) { return s.id === 's02-base-game'; })[0];
  var c = JSON.parse(JSON.stringify(s2));
  c.id = 's02b-auto-spinning'; c.code = 'S2b'; c.title = 'Base Game · Auto Spinning';
  c.purpose = 'Same screen as S2 while an Auto Spin run is active.';
  c.actions = 'Stop → stop after the current round. Minus, plus, Auto, Buy Bonus, $ and the Menu are disabled.';
  c.states = 'Spinning with count · Count reaches 0 → S2.';
  c.rules = 'Counts down by 1 as each spin starts. Ends by itself at 0 or when balance < bet. Win overlays close by themselves (3.8 s). Minus, plus and Auto are shown at 35% opacity and cannot be tapped.';
  c.boxes.forEach(function (b) {
    if (b.n === 16) { b.label = 'STOP\n10'; b.kind = 'primary'; b.x = 155; b.y = 592; b.w = 80; b.h = 80; b.style = 'border-radius:12px;'; b.to = 's02-base-game'; }
    if (b.n === 15 || b.n === 17 || b.n === 18) { b.style = 'opacity:.35;'; b.to = null; }
    if (b.n === 8 || b.n === 9 || b.n === 13) { b.style = 'opacity:.35;'; b.to = null; }
  });
  c.elements = c.elements.map(function (e) {
    if (e.n === 16) return { n: 16, element: 'Stop button with count', format: 'Rounded square 76 × 76 px; whole number of spins left (10, 9 … 1), up to 4 digits (1000)', behaviour: 'Counts down by 1 as each spin starts. Tap → stop after the current round. Ends by itself at 0 or when balance < bet.' };
    if (e.n === 15 || e.n === 17 || e.n === 18) return { n: e.n, element: e.element + ' (disabled)', format: 'At 35% opacity', behaviour: 'Not tappable during Auto Spin.' };
    return e;
  });
  c.links = [ { from: 16, to: 's02-base-game', label: 'Stop / count reaches 0', keep: true }, { to: 's12-win-overlay', label: 'Win ≥ 20× bet', auto: true } ];
  var i = window.WF_SCREENS.indexOf(s2);
  window.WF_SCREENS.splice(i + 1, 0, c);
})();
