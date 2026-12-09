# Pinas-Scatter! wireframe kit: how to edit (no AI, no build step)

Open `index.html` in Chrome (double-click works; no server needed). Every screen is data in ONE file: `data/screens.js`. Edit it in VS Code, save, refresh the browser.

## Change text or a table row
Find the screen by its `id` (for example `s02-base-game`). Edit `purpose`, `actions`, `states`, `rules`, or a row inside `elements:[ ... ]`. Keep the quotes and commas.

## Move or resize a box
Each box is `{ n:7, label:'REEL GRID', x:5, y:174, w:381, h:305, kind:'reels' }`. Change x/y/w/h. Units are game px in a 390 × 690 area (prototype px × 0.7617). x counts from the left, y from the top.

## Add a box
Add a line to `boxes:[ ... ]`. Give it the next number `n` and add a matching row (same `n`) in `elements`. No `n` = no red badge and no table row.
Look: `kind` can be tile, btn, primary, round, wheel, host, reels, banner, sheet, bg, text, sym, input, dim.

## Make a box clickable
Add `to:'s07-bet-options'` to the box. For a link that happens by itself (no tap), add it to `links` with `auto:true`; it shows as an orange chip and arrow on the flow map.
`links:[ { from:12, to:'s07-bet-options', label:'Tap bet' } ]` also makes box 12 clickable.

## Add a screen
Copy a whole `{ id:..., ... }` block, give it a new unique `id` and `code`, add a comma between blocks. Set `base:'s02-base-game'` to draw the base game dimmed underneath (for sheets and pop-ups). Screens appear in the list and the flow map automatically, in file order, grouped by `board`.

## Re-export PNGs for the PRD
Needs Node and `npm i playwright` (plus Chrome installed). From the project root: `node tools/export-wireframes.js` writes `prd/wireframes-v09/<id>.png` (1600 px wide, 2× sharp).

Files: `wf.css` = look, `wf.js` = renderer (don't need to touch), `screen.html` / `index.html` = pages.

## Flow boards (data/boards.js)
The five boards on the index page (Loading, Window Navigation, Game, Scatter & Win, Disconnection) come from `data/boards.js`. Each board lists `items` (phones taken from screens.js by id, placed by col/row), `arrows` (from `'item:buttonNumber'` to an item, with side l/r/t/b and a label; `auto:true` = dashed) and a `notes` table. A red ring on an item = `ring:[boxNumbers]`. Change a phone's text with `labels:{boxNumber:'text'}`. Re-export with `node tools/export-wireframes.js` (writes `board-*.png`).
