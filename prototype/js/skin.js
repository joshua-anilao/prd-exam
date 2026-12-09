// SKIN: everything theme-specific. Neutral code-drawn placeholders (no PG art/names). Swap this file for a theme.
(function (g) {
  const WB = g.WB = g.WB || {};
  WB.skin = {
    title: 'PINAS-SCATTER!',
    currency: '₱',
    palette: { bg1: '#1b1030', bg2: '#0c0618', panel: '#2a1850', gold: '#ffc83d', text: '#fff', accent: '#ff4d8d' },
    labels: { win: 'WIN', fs: 'FREE SPINS', spin: 'SPIN', wild: 'WILD', scatter: 'SCATTER' },
    symbols: { // id -> {label, color, shape}
      P1: { label: '★', color: '#ff4d8d', shape: 'diamond' }, P2: { label: '♣', color: '#ff9c2f', shape: 'hex' },
      P3: { label: '♦', color: '#35c6a0', shape: 'tri' }, P4: { label: '●', color: '#5aa9ff', shape: 'circle' },
      A: { label: 'A', color: '#ffd23d', shape: 'tile' }, K: { label: 'K', color: '#3ddc84', shape: 'tile' },
      Q: { label: 'Q', color: '#4aa3ff', shape: 'tile' }, J: { label: 'J', color: '#b45cff', shape: 'tile' },
      T: { label: '10', color: '#ff4d6d', shape: 'tile' },
      W: { label: 'WILD', color: '#ffffff', shape: 'wild' }, S: { label: 'SCAT', color: '#7cf7ff', shape: 'scatter' }
    },
    // The multiplier plate on top of the grid (reference layout: three sockets, current in the middle, previous left, next right).
    // Theme replaces draw(). state = {vals:[prev,cur,next] labels, old:[...], p:0..1 rotation progress, fs:bool}
    plate: {
      pos: [[154, 150, 38], [257, 92, 48], [358, 150, 38]],
      draw(ctx, st, t) {
        ctx.save();
        // plate body (neutral metal shape)
        const g = ctx.createLinearGradient(0, 0, 0, 210); g.addColorStop(0, st.fs ? '#6a3a8a' : '#5b5d66'); g.addColorStop(1, '#25262c');
        ctx.fillStyle = g; ctx.strokeStyle = st.fs ? '#ff7ad0' : '#c9953a'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(60, 215); ctx.lineTo(60, 120); ctx.quadraticCurveTo(60, 20, 150, 12); ctx.lineTo(364, 12); ctx.quadraticCurveTo(452, 20, 452, 120); ctx.lineTo(452, 215); ctx.closePath(); ctx.fill(); ctx.stroke();
        // sockets
        for (const [x, y, r] of this.pos) { ctx.fillStyle = '#121216'; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.fillStyle = '#c9953a'; ctx.beginPath(); ctx.moveTo(257, 168); ctx.lineTo(272, 190); ctx.lineTo(257, 212); ctx.lineTo(242, 190); ctx.fill(); // plain emblem
        const lab = (txt, x, y, r, a, dim) => { ctx.globalAlpha = a; ctx.fillStyle = dim ? '#6b5a32' : '#ffc83d'; ctx.font = `bold ${Math.round(r * 0.85)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 2); ctx.globalAlpha = 1; };
        const P = this.pos, p = st.p;
        if (p >= 1) { lab(st.vals[0], ...P[0].slice(0, 2), P[0][2], 1, true); lab(st.vals[1], ...P[1].slice(0, 2), P[1][2], 1, false); lab(st.vals[2], ...P[2].slice(0, 2), P[2][2], 1, true); }
        else { const e = p; const L = (a, b) => a + (b - a) * e;
          lab(st.old[0], L(P[0][0], 40), L(P[0][1], 150), P[0][2], 1 - e, true);
          lab(st.old[1], L(P[1][0], P[0][0]), L(P[1][1], P[0][1]), L(P[1][2], P[0][2]), 1, e < .5);
          lab(st.old[2], L(P[2][0], P[1][0]), L(P[2][1], P[1][1]), L(P[2][2], P[1][2]), 1, e < .5);
          lab(st.vals[2], L(480, P[2][0]), P[2][1], P[2][2], e, true); }
        if (st.glow > 0) { ctx.shadowColor = '#ff9a2a'; ctx.shadowBlur = 30 * st.glow; ctx.strokeStyle = `rgba(255,160,40,${st.glow})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(P[1][0], P[1][1], P[1][2] + 6, 0, 7); ctx.stroke(); }
        ctx.restore();
      }
    },
    drawSymbol(ctx, id, x, y, s, gold, t) { // x,y = top-left, s = cell size
      const d = this.symbols[id], pad = s * 0.08, w = s - pad * 2, cx = x + s / 2, cy = y + s / 2;
      ctx.save();
      const rr = (X, Y, W, H, R) => { ctx.beginPath(); ctx.moveTo(X + R, Y); ctx.arcTo(X + W, Y, X + W, Y + H, R); ctx.arcTo(X + W, Y + H, X, Y + H, R); ctx.arcTo(X, Y + H, X, Y, R); ctx.arcTo(X, Y, X + W, Y, R); ctx.closePath(); };
      rr(x + pad, y + pad, w, w, s * 0.16); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
      ctx.fillStyle = d.color; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
      const R = w * 0.36;
      if (d.shape === 'diamond') { ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.2); ctx.lineTo(cx + R, cy); ctx.lineTo(cx, cy + R * 1.2); ctx.lineTo(cx - R, cy); ctx.closePath(); }
      else if (d.shape === 'hex') { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 1.1); } ctx.closePath(); }
      else if (d.shape === 'tri') { ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.15); ctx.lineTo(cx + R * 1.1, cy + R * 0.85); ctx.lineTo(cx - R * 1.1, cy + R * 0.85); ctx.closePath(); }
      else if (d.shape === 'circle') { ctx.beginPath(); ctx.arc(cx, cy, R * 1.05, 0, 7); }
      else if (d.shape === 'wild') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? R * 0.55 : R * 1.25; ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } ctx.closePath(); }
      else if (d.shape === 'scatter') { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr2 = i % 2 ? R * 0.75 : R * 1.25; ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } ctx.closePath(); }
      else { rr(cx - R, cy - R, R * 2, R * 2, R * 0.35); }
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = (d.shape === 'wild' || d.shape === 'scatter') ? '#1b1030' : '#fff';
      ctx.font = `bold ${Math.round(s * (d.label.length > 2 ? 0.2 : 0.34))}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.label, cx, cy + 1);
      if (gold) { ctx.fillStyle = 'rgba(255,200,61,.14)'; rr(x + pad, y + pad, w, w, s * 0.16); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = `hsl(${42 + Math.sin(t / 200) * 6},100%,${58 + Math.sin(t / 150) * 8}%)`; rr(x + pad, y + pad, w, w, s * 0.16); ctx.stroke(); }
      ctx.restore();
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
