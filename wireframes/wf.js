/* wf.js — grey-box wireframe renderer. No framework, no fetch: works over file:// too.
   You normally never edit this file. Edit data/screens.js instead (see README.md). */
(function(){
  var S = window.WF_SCREENS || [];
  var byId = {}; S.forEach(function(s){ byId[s.id] = s; });
  function esc(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function url(id){ return 'screen.html?id=' + encodeURIComponent(id) + (/[?&]export=1/.test(location.search) ? '&export=1' : ''); }
  function targetOf(s, b){
    if (b.to) return b.to;
    var l = (s.links || []).filter(function(x){ return x.from === b.n && !x.auto; })[0];
    return l ? l.to : null;
  }
  function boxesHtml(s, interactive){
    return (s.boxes || []).map(function(b){
      var to = interactive ? targetOf(s, b) : null;
      var st = 'left:'+b.x+'px;top:'+b.y+'px;width:'+b.w+'px;height:'+b.h+'px;' + (b.style || '');
      return '<div class="box '+(b.kind||'tile').split(' ').map(function(k){return 'kind-'+k;}).join(' ')+(to?' go':'')+'" style="'+st+'"'+(to?' data-to="'+esc(to)+'" title="Go to '+esc(to)+'"':'')+'>'+
        (b.n != null ? '<span class="badge">'+esc(b.n)+'</span>' : '') + esc(b.label || '').replace(/\n/g,'<br>') + '</div>';
    }).join('');
  }
  function phone(s, interactive){
    var h = '<div class="phone">';
    if (s.base && byId[s.base]) h += '<div class="base">' + boxesHtml(byId[s.base], false) + '</div><div class="shade"></div>';
    h += boxesHtml(s, interactive) + '</div>';
    return h;
  }
  function table(cols, rows, cls){
    return '<table class="t"><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){ return '<tr>'+r.map(function(c,i){ return '<td'+(i===0&&cls==='n'?' class="n"':'')+'>'+esc(c)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table>';
  }
  function panel(s){
    var h = '<div class="panel"><h2><span class="code">'+esc(s.code)+'</span>'+esc(s.title)+'</h2><div class="note">'+esc(s.board)+' board</div>';
    var kv = [['Purpose',s.purpose],['Actions',s.actions],['States',s.states],['Rules',s.rules],['Notes',s.notes]].filter(function(r){return r[1];});
    h += '<table class="t">'+kv.map(function(r){return '<tr><td class="k">'+r[0]+'</td><td>'+esc(r[1])+'</td></tr>';}).join('')+'</table>';
    var links = s.links || [];
    if (links.length){
      h += '<div class="chips">' + links.map(function(l){
        var t = byId[l.to]; var lab = (l.auto ? '→ ' : '') + esc(l.label || '') + ' → ' + esc(t ? t.code + ' ' + t.title : l.to) + (l.auto ? ' (auto)' : '');
        return '<a class="chip'+(l.auto?' auto':'')+'" href="'+url(l.to)+'">'+(l.from?'['+l.from+'] ':'')+lab+'</a>';
      }).join('') + '</div>';
    }
    if (s.elements && s.elements.length){
      h += '<h3>Screen elements</h3>' + table(['#','Element','Content and format','Behaviour'], s.elements.map(function(e){return [e.n,e.element,e.format,e.behaviour];}), 'n');
    }
    (s.extra || []).forEach(function(x){ h += '<h3>'+esc(x.title)+'</h3>' + (x.text ? '<div class="note">'+esc(x.text)+'</div>' : '') + (x.cols ? table(x.cols, x.rows) : ''); });
    return h + '</div>';
  }
  function wireClicks(root){
    root.addEventListener('click', function(e){
      var b = e.target.closest('[data-to]'); if (b) location.href = url(b.getAttribute('data-to'));
    });
  }
  window.WF = { byId: byId, screens: S, url: url, phone: phone, panel: panel, wireClicks: wireClicks, esc: esc };

  /* ---------- screen.html ---------- */
  window.WF.renderScreen = function(){
    var q = new URLSearchParams(location.search), id = q.get('id') || (S[0] && S[0].id);
    if (q.get('export') === '1') document.body.classList.add('export');
    var i = S.findIndex(function(s){ return s.id === id; }), s = S[i];
    if (!s){ document.body.innerHTML = '<p style="padding:20px">Unknown screen id: '+esc(id)+'. <a href="index.html">Back to list</a></p>'; return; }
    document.title = s.code + ' ' + s.title + ' · Pinas-Scatter! wireframes';
    var prev = S[i-1], next = S[i+1];
    document.getElementById('bar').innerHTML = '<a href="index.html">☰ All screens</a><a href="index.html#flowtop">⇄ Flow</a><h1>'+esc(s.code)+' · '+esc(s.title)+'</h1>'+
      '<a class="'+(prev?'':'off')+'" href="'+(prev?url(prev.id):'#')+'">‹ Prev</a><a class="'+(next?'':'off')+'" href="'+(next?url(next.id):'#')+'">Next ›</a>';
    var cap = document.getElementById('capture');
    cap.innerHTML = '<div class="page"><div class="phonewrap">'+phone(s,true)+'</div>'+panel(s)+'</div>';
    wireClicks(cap);
    document.body.setAttribute('data-ready','1');
  };

  /* ---------- index.html ---------- */
  window.WF.renderIndex = function(){
    var boards = [], seen = {};
    S.forEach(function(s){ if(!seen[s.board]){ seen[s.board]=1; boards.push(s.board);} });
    var h = '';
    boards.forEach(function(b){
      h += '<div class="board"><b>'+esc(b)+'</b></div><div class="grid">' + S.filter(function(s){return s.board===b;}).map(function(s){
        return '<a class="card" href="'+url(s.id)+'"><div class="thumb">'+phone(s,false)+'</div><b>'+esc(s.code)+' · '+esc(s.title)+'</b></a>';
      }).join('') + '</div>';
    });
    document.getElementById('cards').innerHTML = h;
  };

  /* ---------- flow boards (index.html and export) ----------
     data/boards.js: window.WF_BOARDS. Each board = a grid of phone screens, blue arrows from the exact button pressed
     (red ring + numbered marker), notes table below. See README. */
  var BLUE = '#2f6fed', RED = '#d6221f';
  function lookupBox(s, key){
    var bs = s.boxes || []; key = String(key);
    if (/^\d+$/.test(key)) return bs.filter(function(b){ return String(b.n) === key; })[0];
    return bs.filter(function(b){ return (b.label || '').indexOf(key) === 0; })[0];
  }
  window.WF.renderBoard = function(host, B){
    var S = B.S, PW = 390 * S, PH = 690 * S, M = B.margin || 40, TOP = B.top || 110, CAP = 40, items = {}, rows = 0, cols = 0;
    B.items.forEach(function(it){
      if (it.x == null) { it.x = M + it.col * B.px; it.y = TOP + it.row * B.py; }
      items[it.id] = it; rows = Math.max(rows, (it.y + (it.note ? 0 : CAP + PH))); 
    });
    var W = B.w, H = rows + 40, h = '<div class="board" id="board-'+B.id+'" style="width:'+W+'px"><div class="btitle"><b>'+esc(B.title)+'</b> '+esc(B.sub || '')+'</div>';
    h += '<div class="bcanvas" style="width:'+W+'px;height:'+H+'px">';
    (B.frames || []).forEach(function(f){ h += '<div class="bframe" style="left:'+f.x+'px;top:'+f.y+'px;width:'+f.w+'px;height:'+f.h+'px"><span>'+esc(f.label)+'</span></div>'; });
    B.items.forEach(function(it){
      if (it.note){ h += '<div class="bnote" style="left:'+it.x+'px;top:'+it.y+'px;width:'+(it.w || PW)+'px">'+esc(it.note)+'</div>'; return; }
      var s = JSON.parse(JSON.stringify(byId[it.screen])), base = s.base && byId[s.base];
      var edit = function(sc){ (sc.boxes || []).forEach(function(b){
        if (it.labels && it.labels[b.n] != null) b.label = it.labels[b.n];
        if (it.dim && it.dim.indexOf(b.n) >= 0) b.style = (b.style || '') + 'opacity:.35;';
        if (it.ring && it.ring.some(function(r){ return typeof r === 'number' ? r === b.n : (b.label || '').indexOf(r) === 0; })) b.style = (b.style || '') + 'box-shadow:0 0 0 6px '+RED+';z-index:6;overflow:visible;';
      }); };
      edit(s); (it.extraBoxes || []).forEach(function(b){ s.boxes.push(b); });
      var inner = (base ? '<div class="base">'+boxesHtml(base,false)+'</div><div class="shade"></div>' : '') + boxesHtml(s,false);
      h += '<div class="bitem" style="left:'+it.x+'px;top:'+it.y+'px;width:'+PW+'px"><div class="bcap" style="width:'+(it.capw || PW + 40)+'px">'+esc(it.caption || (s.code + ' · ' + s.title))+'</div>'+
           '<div class="bwrap" style="width:'+PW+'px;height:'+PH+'px"><div class="bphone" style="transform:scale('+S+')">'+inner+'</div></div></div>';
    });
    /* arrows */
    var svg = '<svg class="barrows" width="'+W+'" height="'+H+'"><defs><marker id="bm-'+B.id+'" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="14" refY="8" orient="auto"><path d="M0,1L16,8L0,15z" fill="'+BLUE+'"/></marker></defs>';
    (B.arrows || []).forEach(function(a){
      var f = a.from.split(':'), src = items[f[0]], T = items[a.to], sb = src.note ? null : lookupBox(byId[src.screen], f[1]);
      var Sx, Sy;
      if (sb){ Sx = src.x + (sb.x + sb.w / 2) * S; Sy = src.y + CAP + (sb.y + sb.h / 2) * S; }
      else { Sx = src.x + (src.w || PW) / 2; Sy = src.y + 20; }
      Sx += (a.sx || 0); Sy += (a.sy || 0);
      var tw = T.note ? (T.w || PW) : PW, th = T.note ? 70 : PH, ty0 = T.note ? T.y : T.y + CAP, tf = a.tf == null ? .5 : a.tf, side = a.side || 'l', gy = a.gy || 28, pts = [[Sx, Sy]], P;
      if (side === 'l') { P = [T.x, ty0 + th * tf]; var mx = a.mx != null ? a.mx : T.x - 22; pts.push([mx, Sy], [mx, P[1]], P); }
      else if (side === 'r') { P = [T.x + tw, ty0 + th * tf]; var mx2 = a.mx != null ? a.mx : T.x + tw + 22; pts.push([mx2, Sy], [mx2, P[1]], P); }
      else if (side === 't') { P = [T.x + tw * tf, ty0]; var my = ty0 - gy; pts.push([Sx, my], [P[0], my], P); }
      else { P = [T.x + tw * tf, ty0 + th]; var my2 = a.my != null ? a.my : ty0 + th + gy; pts.push([Sx, my2], [P[0], my2], P); }
      (a.via || []).forEach(function(v, i){ pts.splice(1 + i, 0, v); });
      var d = 'M' + pts.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L');
      svg += '<path d="'+d+'" fill="none" stroke="'+BLUE+'" stroke-width="3"'+(a.auto?' stroke-dasharray="10 7"':'')+' stroke-linejoin="round" marker-end="url(#bm-'+B.id+')"/>';
      /* label: on the longest segment */
      var best = 0, bi = 0; for (var i = 0; i < pts.length - 1; i++){ var L = Math.abs(pts[i+1][0]-pts[i][0]) + Math.abs(pts[i+1][1]-pts[i][1]); if (L > best){ best = L; bi = i; } }
      var lx = (pts[bi][0] + pts[bi+1][0]) / 2, ly = (pts[bi][1] + pts[bi+1][1]) / 2, vert = Math.abs(pts[bi+1][1]-pts[bi][1]) > Math.abs(pts[bi+1][0]-pts[bi][0]);
      if (side === 'l' || side === 'r') { var gp = B.px - PW; lx = side === 'l' ? T.x - gp / 2 : T.x + tw + gp / 2; ly = pts[1][1]; vert = false; }
      if (a.lx != null) { lx = a.lx; ly = a.ly; }
      if (a.label) svg += '<text class="alab" x="'+lx+'" y="'+(ly + (vert ? 0 : -7))+'" text-anchor="'+(vert ? 'start' : 'middle')+'" dx="'+(vert ? 8 : 0)+'" paint-order="stroke" stroke="#fafafa" stroke-width="5">'+esc(a.label)+'</text>';
      if (a.n != null && sb){ var mxk = src.x + (sb.x + sb.w / 2) * S, myk = src.y + CAP + sb.y * S - 4; svg += '<circle cx="'+mxk+'" cy="'+myk+'" r="15" fill="'+RED+'" stroke="#fff" stroke-width="2"/><text class="mk" x="'+mxk+'" y="'+(myk+6)+'" text-anchor="middle">'+a.n+'</text>'; }
    });
    h += svg + '</svg></div>';
    if (B.notes && B.notes.length){
      var half = Math.ceil(B.notes.length / 2), tbl = function(list){ return '<table class="bt"><thead><tr><th>#</th><th>Item</th><th>What it does</th></tr></thead><tbody>'+list.map(function(r){ return '<tr><td><span class="mkd">'+esc(r[0])+'</span></td><td><b>'+esc(r[1])+'</b></td><td>'+esc(r[2])+'</td></tr>'; }).join('')+'</tbody></table>'; };
      h += '<div class="bnotes"><div class="nh">Notes</div><div class="ncols">' + tbl(B.notes.slice(0, half)) + (B.notes.length > half ? tbl(B.notes.slice(half)) : '') + '</div></div>';
    }
    host.insertAdjacentHTML('beforeend', h + '</div>');
  };
  window.WF.renderBoards = function(host){ host.innerHTML = ''; (window.WF_BOARDS || []).forEach(function(B){ window.WF.renderBoard(host, B); }); };

  /* (old segmented flow maps, no longer used by index.html) Flow maps: window.WF_FLOWS lists the screens of each map; arrows are the links between them. */
  var RET = /^(Close|Cancel|Back|Tap popup|Tap anywhere)/;
  function flows(){
    var host = document.getElementById('flows'); host.innerHTML = '';
    (window.WF_FLOWS || []).forEach(function(m){
      var ids = m.screens.filter(function(id){ return byId[id]; }), set = {}; ids.forEach(function(id){ set[id] = 1; });
      var edges = [], seenE = {};
      ids.forEach(function(id){ (byId[id].links || []).forEach(function(l){
        if (!set[l.to] || l.to === id || l.noflow || (RET.test(l.label || '') && !l.keep)) return;
        var k = id + '>' + l.to; if (seenE[k]) { if (l.label && edges[seenE[k]-1].label.indexOf(l.label) < 0) edges[seenE[k]-1].label += ' / ' + l.label; return; }
        edges.push({ a: id, b: l.to, auto: !!l.auto, label: l.label || '' }); seenE[k] = edges.length; }); });
      var depth = {}, q = [ids[0]]; depth[ids[0]] = 0;
      while (q.length){ var c = q.shift(); edges.forEach(function(e){ if (e.a === c && depth[e.b] == null){ depth[e.b] = depth[c] + 1; q.push(e.b); } }); }
      var maxD = 0; Object.keys(depth).forEach(function(k){ maxD = Math.max(maxD, depth[k]); });
      ids.forEach(function(id){ if (depth[id] == null) depth[id] = maxD + 1; });
      var cols = {}, pos = {}, NW = 250, NH = 36, GX = 120, GY = 22;
      if (m.layout) m.layout.forEach(function(c, d){ cols[d] = c.filter(function(id){ return set[id]; }); });
      else ids.forEach(function(id){ var d = depth[id]; (cols[d] = cols[d] || []).push(id); });
      var colOf = {}; Object.keys(cols).forEach(function(d){ cols[d].forEach(function(id){ colOf[id] = +d; }); });
      var rets = {}, fwd = [];
      edges.forEach(function(e){
        if (colOf[e.a] == null || colOf[e.b] == null || colOf[e.a] === colOf[e.b]) return;
        if (colOf[e.b] < colOf[e.a]) { (rets[e.a] = rets[e.a] || []).push('↩ ' + e.label + ' → ' + byId[e.b].code); } else fwd.push(e);
      });
      var nCols = Object.keys(cols).length, H = 24, hts = {};
      Object.keys(cols).forEach(function(d){ var y = 12; cols[d].forEach(function(id){ var h = NH + 13 * (rets[id] ? rets[id].length : 0); hts[id] = h; pos[id] = {x: 12 + d*(NW+GX), y: y}; y += h + GY; }); H = Math.max(H, y - GY + 12); });
      var W = 24 + nCols*(NW+GX) - GX;
      var svg = '<svg width="'+W+'" height="'+H+'"><defs><marker id="ah-'+m.id+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0L8,4L0,8z" fill="#555"/></marker><marker id="ao-'+m.id+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0L8,4L0,8z" fill="#e08a00"/></marker></defs>';
      fwd.forEach(function(e){
        var a = pos[e.a], b = pos[e.b], x1 = a.x + NW, y1 = a.y + NH/2, x2 = b.x, y2 = b.y + NH/2, dx = (x2 - x1) / 2;
        svg += '<path d="M'+x1+','+y1+' C'+(x1+dx)+','+y1+' '+(x2-dx)+','+y2+' '+x2+','+y2+'" fill="none" stroke="'+(e.auto?'#e08a00':'#666')+'" stroke-width="1.4"'+(e.auto?' stroke-dasharray="5 3"':'')+' marker-end="url(#'+(e.auto?'ao-':'ah-')+m.id+')"/>';
        if (e.label) svg += '<text class="el" x="'+(x2 - 8)+'" y="'+(y2 - 4 + (y2 === y1 ? 0 : (y2 > y1 ? -2 : 8)))+'" text-anchor="end" paint-order="stroke" stroke="#fff" stroke-width="3">'+esc(e.label.length > 30 ? e.label.slice(0,29)+'…' : e.label)+'</text>';
      });
      ids.forEach(function(id){ var p = pos[id], s = byId[id];
        svg += '<g class="node" data-to="'+esc(id)+'"><rect x="'+p.x+'" y="'+p.y+'" width="'+NW+'" height="'+hts[id]+'" rx="6"/><text x="'+(p.x+10)+'" y="'+(p.y+23)+'">'+esc(s.code+' '+s.title)+'</text>' +
          (rets[id] || []).map(function(r,i){ return '<text class="el" x="'+(p.x+10)+'" y="'+(p.y+NH+4+13*i)+'">'+esc(r.length > 40 ? r.slice(0,39)+'…' : r)+'</text>'; }).join('') + '</g>'; });
      var d = document.createElement('div'); d.className = 'flowmap'; d.id = 'flow-' + m.id;
      d.innerHTML = '<h3>'+esc(m.title)+'</h3><div class="note">'+esc(m.note || '')+' Solid arrow = button press. Dashed orange = automatic.</div><div class="flowsvg">'+svg+'</svg></div>';
      host.appendChild(d);
    });
    host.addEventListener('click', function(e){ var n = e.target.closest('[data-to]'); if (n) location.href = url(n.getAttribute('data-to')); });
  }
  function flow(){ flows(); }
})();
