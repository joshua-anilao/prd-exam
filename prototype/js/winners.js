// Simulated "latest winners" ticker (prototype only: names/amounts are random, NOT real players). A real build needs a server feed.
(function (g) {
  const WB = g.WB = g.WB || {};
  const $ = id => document.getElementById(id);
  const AL = 'abcdefghijkmnpqrstuvwxyz0123456789', BETS = [0.5, 1, 2, 5, 10, 20, 50, 100];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const name = () => { let s = ''; const n = 4 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) s += pick(AL); return s; };
  const mult = () => { const r = Math.random(); return r < .55 ? 20 + Math.floor(Math.random() * 40) : r < .85 ? 60 + Math.floor(Math.random() * 90) : r < .97 ? 150 + Math.floor(Math.random() * 350) : 500 + Math.floor(Math.random() * 1500); };
  const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let timer = null, hideT = null;
  WB.showWinner = () => {
    const el = $('winners'); if (!el) return; const x = mult(), bet = pick(BETS);
    el.innerHTML = `<span class="wnm">*******${name()}</span> has won <b>${x}</b><i>X</i> bonus of <b>${fmt(x * bet)}</b> !`;
    el.classList.remove('out'); el.classList.add('in'); clearTimeout(hideT);
    hideT = setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); }, 4500);
  };
  const next = first => { timer = setTimeout(() => { WB.showWinner(); next(false); }, first ? 6000 + Math.random() * 6000 : 22000 + Math.random() * 26000); }; // ~1-2 per minute
  if (!document.getElementById('sp-go')) next(true); // with a loading screen the first notice waits for GET STARTED (Josh, Dec 10: it showed on the loading screen)
  WB.winnersStart = () => { clearTimeout(timer); timer = setTimeout(() => { WB.showWinner(); next(false); }, 2500 + Math.random() * 1500); }; // first notice 2.5-4 s after GET STARTED (Josh, Dec 10: it felt slow to appear)
})(window);
