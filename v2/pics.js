/* Bonding Sandbox v2: the 3D pictures on the cards, made with the main page's own mesh kit. +y is down. */
const V2P = (function(){
  const PC = {blue:{c:[0, 114, 206], k:'paint'}, red:{c:[228, 0, 43], k:'paint'}, gold:{c:[255, 209, 0], k:'paint'}, ink:{c:[40, 44, 54], k:'paint'}, page:{c:[244, 239, 224], k:'glow'}, wood:{c:[206, 160, 108], k:'paint'}, glass:{c:[128, 160, 206], k:'glass', a:1, b:0.03}, cup:{c:[246, 190, 40], k:'metal'}};
  const AT = {H:[[236, 240, 246], 8], C:[[78, 86, 100], 12.5], N:[[60, 100, 222], 12.5], O:[[226, 40, 48], 12.5], Na:[[150, 108, 220], 19], Cl:[[60, 178, 96], 21]};
  let MOL = null, R = null;
  /* one layer of solids; a later layer is always painted over an earlier one */
  const lay = (f, cam) => { m3Begin(R.g, R.P3, cam || R.cam); f(); m3End(); };
  function shade(x, z, y, rx, rz){ const g = R.g, p = R.P3({x, y, z}), a = rx*R.sc, b = (rz || rx)*R.sc*0.3, G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, 'rgba(26,32,48,.30)'); G.addColorStop(0.55, 'rgba(26,32,48,.17)'); G.addColorStop(1, 'rgba(26,32,48,0)'); g.save(); g.translate(p.x, p.y); g.scale(a*1.22, b*1.22); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
  function ball(q, e, k){ const g = R.g, [c, r0] = AT[e], r = r0*R.sc*(k || 1), G = g.createRadialGradient(q.x - r*0.36, q.y - r*0.42, r*0.04, q.x - r*0.1, q.y - r*0.12, r*1.12), m = (t, w) => 'rgb('+c.map(v=>Math.round(v*t + (255 - v*t)*w)).join()+')'; G.addColorStop(0, m(1, 0.92)); G.addColorStop(0.16, m(1, 0.42)); G.addColorStop(0.5, m(1, 0)); G.addColorStop(0.86, m(0.6, 0)); G.addColorStop(1, m(0.72, 0.08)); g.fillStyle = G; g.beginPath(); g.arc(q.x, q.y, r, 0, TAU); g.fill(); }
  /* atoms [[symbol, x, y, z]...] and bonds [[i, j, order]...], far ones first */
  function sticks(A, B, k){
    const g = R.g, q = A.map(a=>R.P3({x:a[1], y:a[2], z:a[3]})), L = q.map((p, i)=>[p.z, ()=>ball(p, A[i][0], k)]);
    B.forEach(([i, j, o])=>{ const a = q[i], b = q[j]; L.push([Math.max(a.z, b.z) + 0.1, ()=>{ const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; for(let n=0;n<(o || 1);n++){ const f = (n - ((o || 1) - 1)/2)*7.5*R.sc; [['#6F7A8C', 5.6], ['#A9B3C2', 3.4], ['#E4E8EF', 1.2]].forEach(([s, w])=>{ g.strokeStyle = s; g.lineWidth = w*R.sc; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x - dy/l*f, a.y + dx/l*f); g.lineTo(b.x - dy/l*f, b.y + dx/l*f); g.stroke(); }); } }]); });
    L.sort((a, b)=>b[0] - a[0]).forEach(x=>x[1]());
  }
  const water = (x, y, z, t) => [['O', x, y, z], ['H', x + Math.cos(t)*17, y + Math.sin(t)*17, z + 5], ['H', x + Math.cos(t + 1.82)*17, y + Math.sin(t + 1.82)*17, z - 5]];
  const liq = (c, a) => ({c:c.map(v=>v*1.22 + 10), k:'paint', a:a || 0.86}), top = c => ({c:c.map(v=>Math.round(v + (255 - v)*0.42)), k:'glow', a:0.92});
  /* a glass vessel with something in it: walls behind, liquid, what floats, walls in front */
  function vessel(c, wall, body, rTop, yTop, col, mid){
    lay(()=>m3Lathe(c, wall, PC.glass, {seg:40, half:'back'})); lay(()=>{ m3Lathe(c, body, liq(col), {seg:40}); m3Lathe(c, [[0, yTop], [rTop, yTop]], top(col), {seg:40}); }); if(mid) mid(); lay(()=>m3Lathe(c, wall, PC.glass, {seg:40, half:'front'}));
    const g = R.g, a = R.P3({x:c[0], y:c[1], z:c[2]}), w = wall[Math.floor(wall.length*0.6)][0]; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round'; g.lineWidth = 3.4*R.sc; const q = wall[wall.length - 3], p = wall[wall.length - 4]; g.beginPath(); g.moveTo(a.x - p[0]*R.sc*0.80, a.y + (p[1]*0.75 + q[1]*0.25)*R.sc*R.C[2]); g.lineTo(a.x - q[0]*R.sc*0.80, a.y + (p[1]*0.2 + q[1]*0.8)*R.sc*R.C[2]); g.stroke();
  }
  function bubbles(c, r, y0, y1, n){ const g = R.g; for(let i=0;i<n;i++){ const a = i*2.4, t = r*Math.sqrt((i + 0.6)/n), p = R.P3({x:c[0] + Math.cos(a)*t, y:y0 + (y1 - y0)*((i*0.37) % 1), z:c[2] + Math.sin(a)*t}); g.fillStyle = 'rgba(255,255,255,.38)'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.1*R.sc; g.beginPath(); g.arc(p.x, p.y, (1.8 + i % 3)*R.sc, 0, TAU); g.fill(); g.stroke(); } }
  const flask = (c, col, mid) => vessel(c, [[14, -62], [16, -63], [13, -58], [12, -26], [42, 36], [43, 42], [38, 46]], [[25, 4], [40.5, 36], [41, 41], [37, 44], [0, 44]], 25, 4, col, mid);
  const beaker = (c, col, mid) => vessel(c, [[48, -52], [53, -55], [50, -48], [50, 38], [48, 43], [43, 46]], [[47.5, -14], [47.5, 38], [43, 43], [0, 43]], 47.5, -14, col, mid);
  function book(y, w, d, h, m, t){ m3Block([0, y, 0], w - 3, d - 2, w - 3, d - 2, h - 6, PC.page, {turn:t}); m3Block([0, y - h/2 + 1.5, 0], w, d, w, d, 3, m, {turn:t, dz:-3}); m3Block([0, y + h/2 - 1.5, 0], w, d, w, d, 3, m, {turn:t}); const s = Math.sin(t), c = Math.cos(t); m3Block([(-w + 2)*c, y, (-w + 2)*s], 2.4, d, 2.4, d, h, m, {turn:t, dz:-2}); }
  const face = (c, U, V, f) => m3Plane(R.g, R.P3, c, U, V, f);
  const write = (t, x, y, px, col) => { const g = R.g; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 '+px+'px Spectral, Georgia, serif'; g.fillText(t, x, y); };
  function tile(x, y, z, s, n, m, ink, t){ const w = 30; lay(()=>m3Block([x, y, z], w, 11, w, 11, w*1.86, m, {turn:t})); const U = [Math.cos(t), 0, Math.sin(t)], c = [x + Math.sin(t)*11.2, y, z - Math.cos(t)*11.2]; face(c, U, [0, 1, 0], ()=>{ R.g.fillStyle = 'rgb('+m.c.join()+')'; R.g.fillRect(-w + 0.6, -w*0.93 + 0.6, 2*w - 1.2, w*1.86 - 1.2); write(s, 0, 4, 33, ink); write(n, -20, -18, 10, ink); }); }
  const D = {
    explore(){ shade(0, 0, 92, 82); const m = MOL || (MOL = caffeine()); sticks(m.a, m.b);
      sticks(water(-96, -62, 30, 0.5), [[0, 1], [0, 2]], 0.8); sticks(water(88, 58, -20, 3.5), [[0, 1], [0, 2]], 0.8); },
    experiment(){ shade(-20, 0, 84, 88, 92); shade(64, -44, 84, 46);
      lay(()=>{ m3Block([-24, 68, 8], 58, 50, 62, 54, 26, 'white'); m3Lathe([-24, 52, 8], [[0, 0], [54, 0], [54, 4]], 'dark', {seg:40}); });
      face([-24, 70, -45.2], [1, 0, 0], [0, 1, 0], ()=>{ const g = R.g; g.fillStyle = '#E4002B'; g.beginPath(); g.arc(-30, 0, 6, 0, TAU); g.fill(); g.fillStyle = '#1A1C20'; g.beginPath(); g.roundRect(-14, -6, 44, 12, 3); g.fill(); g.fillStyle = '#FFD100'; g.fillRect(-9, -2, 24, 4); });
      beaker([-24, 5, 8], [0, 122, 214], ()=>{ bubbles([-24, 0, 8], 38, 40, -2, 9); lay(()=>m3Rod([-48, 42, 14], [0, 42, 2], 5, 'white', {seg:14})); });
      flask([60, 38, -46], [255, 196, 0], ()=>bubbles([60, 0, -46], 24, 76, 48, 5)); },
    learn(){ shade(0, 4, 88, 96, 84); lay(()=>book(76, 80, 48, 22, PC.ink, 0.06)); lay(()=>book(55, 72, 44, 18, PC.red, -0.1));
      tile(-31, 17.5, -4, 'H', '1', PC.blue, '#fff', -0.06); tile(32, 17.5, -8, 'O', '8', PC.red, '#fff', 0.05); tile(0, -38.5, -6, 'Na', '11', PC.gold, '#1A1C20', 0.1); },
    mix(){ shade(-34, 10, 82, 56); shade(44, -24, 82, 50); beaker([-34, 36, 14], [0, 122, 214], ()=>bubbles([-34, 0, 14], 36, 76, 30, 8)); flask([46, 36, -26], [232, 24, 60], ()=>bubbles([46, 0, -26], 24, 76, 48, 5)); },
    labs(){ shade(0, 0, 82, 62); const g = R.g, fl = (w, h, c, a) => { const p = R.P3({x:0, y:-20, z:0}), s = R.sc; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(p.x, p.y - h*s); g.bezierCurveTo(p.x + w*0.5*s, p.y - h*0.55*s, p.x + w*s, p.y - h*0.3*s, p.x + w*0.62*s, p.y); g.quadraticCurveTo(p.x, p.y + 5*s, p.x - w*0.62*s, p.y); g.bezierCurveTo(p.x - w*s, p.y - h*0.3*s, p.x - w*0.5*s, p.y - h*0.55*s, p.x, p.y - h*s); g.fill(); g.globalAlpha = 1; };
      lay(()=>{ m3Lathe([0, 60, 0], [[0, 0], [20, 0], [26, 8], [54, 14], [56, 20], [0, 20]], 'dark', {seg:44}); }); lay(()=>m3Rod([14, 54, 0], [78, 60, -26], 5.5, PC.red, {seg:16}));
      lay(()=>{ m3Lathe([0, -18, 0], [[11, 0], [13, 0], [13, 78], [0, 78]], 'steel', {seg:32}); }); lay(()=>m3Lathe([0, 34, 0], [[13, 0], [19, 0], [19, 18], [13, 18]], 'brass', {seg:32})); fl(21, 78, '#3F8FE8', 0.75); fl(14, 58, '#8CC4FF', 0.9); fl(8, 32, '#FFFFFF', 0.95); },
    quick(){ shade(0, 0, 82, 96, 50); const X = [-46, 0, 46], C = [[0, 122, 214], [255, 196, 0], [228, 24, 56]];
      lay(()=>{ m3Block([0, 74, 0], 78, 25, 78, 25, 12, PC.wood); m3Block([-72, 34, 0], 6, 22, 6, 22, 70, PC.wood); m3Block([72, 34, 0], 6, 22, 6, 22, 70, PC.wood); }); lay(()=>m3Block([0, 2, 14], 78, 8, 78, 8, 9, PC.wood));
      X.forEach((x, i)=>{ const w = [[14, -76], [17, -78], [15, -73], [15, 50], [11, 61], [4, 66]], y = [4, -14, 14][i]; vessel([x, 0, -2], w, [[13.5, y], [13.5, 50], [10, 59], [4, 64], [0, 64]], 13.5, y, C[i], ()=>bubbles([x, 0, -2], 9, 56, y + 8, 5)); }); lay(()=>m3Block([0, 2, -20], 78, 4, 78, 4, 9, PC.wood)); },
    course(){ shade(0, 0, 80, 98, 84); lay(()=>book(66, 84, 52, 26, PC.blue, 0.05)); lay(()=>book(41, 76, 47, 22, PC.red, -0.14)); lay(()=>book(18, 72, 45, 22, PC.gold, 0.12)); sticks(water(6, -32, 0, 0.66).map((a, i)=>i ? [a[0], 6 + (a[1] - 6)*1.9, -32 + (a[2] + 32)*1.9, a[3]*1.9] : a), [[0, 1], [0, 2]], 2); },
    challenge(){ shade(0, 0, 82, 56); const g = R.g; lay(()=>{ m3Block([0, 70, 0], 34, 34, 38, 38, 22, PC.ink); }); face([0, 70, -36.5], [1, 0, 0], [0, 1, 0], ()=>{ g.fillStyle = '#FFD100'; g.beginPath(); g.roundRect(-17, -5, 34, 10, 2); g.fill(); });
      const arm = s => lay(()=>{ let q = null; for(let i=0;i<=14;i++){ const t = -1.45 + i/14*2.9, p = [s*(38 + Math.cos(t)*23), -34 + Math.sin(t)*27, 0]; if(q) m3Rod(q, p, 4.2, PC.cup, {seg:12}); q = p; } }); arm(-1); arm(1);
      lay(()=>m3Lathe([0, 0, 0], [[38, -76], [43, -76], [42, -40], [32, -12], [12, 4], [7, 10], [6, 34], [12, 44], [26, 52], [27, 59], [0, 59]], PC.cup, {seg:48})); lay(()=>m3Lathe([0, 0, 0], [[0, -74], [39, -75]], {c:[150, 108, 18], k:'glow'}, {seg:40}));
      face([0, -42, -43], [1, 0, 0], [0, 1, 0], ()=>{ g.fillStyle = '#fff'; g.beginPath(); for(let i=0;i<10;i++){ const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 7 : 16; g.lineTo(Math.cos(a)*r, Math.sin(a)*r); } g.fill(); }); },
    one(){ shade(-6, 0, 84, 74); const g = R.g, c = {x:-14, y:-12, z:0}, p = R.P3(c), r = 58*R.sc; sticks([['Na', -78, 34, 20], ['Cl', 74, -62, 20]], [], 0.62);
      g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.72; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); g.globalAlpha = 1; g.save(); g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.clip(); sticks([['Na', -37, -10, 0], ['Cl', 12, -14, -4]], [], 1.28); g.restore();
      const G = g.createLinearGradient(p.x - r, p.y - r, p.x + r, p.y + r); G.addColorStop(0, '#F2F5F9'); G.addColorStop(0.45, '#8E9AAC'); G.addColorStop(0.7, '#E6EAF0'); G.addColorStop(1, '#6A7588'); g.lineCap = 'round'; const a = 0.82, x = p.x + Math.cos(a)*r, y = p.y + Math.sin(a)*r, X = t => [x + Math.cos(a)*t*R.sc, y + Math.sin(a)*t*R.sc]; g.strokeStyle = '#7C879A'; g.lineWidth = 9*R.sc; g.beginPath(); g.moveTo(...X(2)); g.lineTo(...X(16)); g.stroke(); [['#8E0F22', 17], ['#E4002B', 14], ['#FF6B80', 3.4]].forEach(([s, w], i)=>{ g.strokeStyle = s; g.lineWidth = w*R.sc; const o = i === 2 ? -3*R.sc : 0; g.beginPath(); g.moveTo(X(20)[0] - o*0.7, X(20)[1] + o*0.7); g.lineTo(X(58)[0] - o*0.7, X(58)[1] + o*0.7); g.stroke(); });
      g.strokeStyle = '#5F6A7D'; g.lineWidth = 9*R.sc; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.stroke(); g.strokeStyle = G; g.lineWidth = 6.6*R.sc; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4*R.sc; g.beginPath(); g.arc(p.x, p.y, r*0.82, -2.75, -2.05); g.stroke(); },
    class(){ shade(0, 10, 86, 88, 70); lay(()=>{ m3Rod([0, -74, 10], [0, 84, 52], 4, PC.wood, {seg:12}); }); lay(()=>{ m3Rod([-46, -84, 4], [-64, 86, -14], 4.4, PC.wood, {seg:12}); m3Rod([46, -84, 4], [64, 86, -14], 4.4, PC.wood, {seg:12}); });
      lay(()=>m3Block([0, -20, -8], 84, 4, 84, 4, 98, PC.wood)); lay(()=>m3Block([0, 32, -16], 84, 8, 84, 8, 5, PC.wood)); face([0, -20, -12.4], [1, 0, 0], [0, 1, 0], ()=>{ const g = R.g; g.fillStyle = '#24483E'; g.fillRect(-78, -43, 156, 86); g.lineCap = 'round'; g.strokeStyle = '#F4F6F0'; g.lineWidth = 3; [[-40, -8, -57, 10], [-30, -8, -13, 10]].forEach(([a, b, c, d])=>{ g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); write('O', -35, -18, 24, '#F4F6F0'); write('H', -62, 22, 22, '#F4F6F0'); write('H', -8, 22, 22, '#F4F6F0'); write('104.5°', 43, -10, 18, '#FFD100'); g.beginPath(); g.moveTo(20, 8); g.lineTo(66, 8); g.stroke(); });
      lay(()=>{ m3Rod([24, 26, -22], [42, 26, -22], 2.6, 'white', {seg:10}); m3Rod([48, 26, -22], [60, 26, -22], 2.6, PC.gold, {seg:10}); }); }
  };
  /* caffeine, tilted towards you */
  function caffeine(){
    const A = [], B = [], put = (e, x, y, z) => A.push([e, x, y, z || 0]) - 1, r6 = ['C', 'N', 'C', 'N', 'C', 'C'];
    [0, 1, 2, 3, 4, 5].forEach(i=>{ const a = i*Math.PI/3 + Math.PI/6; put(r6[i], -14 + Math.cos(a)*34, Math.sin(a)*34); }); [0, 1, 2, 3, 4, 5].forEach(i=>B.push([i, (i + 1) % 6, i === 5 ? 2 : 1]));
    const n1 = put('N', 49, 29), c8 = put('C', 68, 0), n2 = put('N', 49, -29); B.push([0, n1, 1], [n1, c8, 1], [c8, n2, 2], [n2, 5, 1]);
    [2, 4].forEach(i=>{ const x = A[i][1] + 14, y = A[i][2], l = Math.hypot(x, y); B.push([i, put('O', A[i][1] + x/l*32, y + y/l*32), 2]); });
    [[1, 0, 1], [3, -1, 0], [n1, 0.35, 0.94]].forEach(([i, dx, dy])=>{ const c = put('C', A[i][1] + dx*32, A[i][2] + dy*32); B.push([i, c, 1]); for(let h=0;h<3;h++){ const a = h*TAU/3, w = Math.cos(a)*18; B.push([c, put('H', A[c][1] + dx*9 - dy*w, A[c][2] + dy*9 + dx*w, 18*Math.sin(a)), 1]); } }); B.push([c8, put('H', 91, 0), 1]);
    const t = 0.5; A.forEach(a=>{ const x = (a[1] - 8)*1.06, y = a[2]*1.06, z = a[3]*1.06; a[1] = x; a[2] = y*Math.cos(t) - z*Math.sin(t) - 4; a[3] = y*Math.sin(t) + z*Math.cos(t); }); return {a:A, b:B};
  }
  return {kinds:Object.keys(D), draw(cv, k, yaw){
    const W = cv.clientWidth, H = cv.clientHeight; if(!W || !H || !D[k]) return; const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(W*d), h = Math.round(H*d); if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const pitch = 0.27, sc = Math.min(W/244, H/222), C = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)], cy = H/2 + 2*sc;
    R = {g, sc, C, cam:{yaw, pitch, dist:1e6}, P3:q=>{ const x = q.x*C[0] - q.z*C[1], z = q.x*C[1] + q.z*C[0]; return {x:W/2 + x*sc, y:cy + (q.y*C[2] - z*C[3])*sc, s:sc, z:q.y*C[3] + z*C[2]}; }};
    try{ D[k](); }catch(e){ console.error('picture '+k, e); m3End(); }
  }};
})();
