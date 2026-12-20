/* Bonding Sandbox v2: Explore, Experiment, Learn. Everything each one opens is the main site's own. */
(function(){
  const V = {hash:window.__v2hash || location.hash, mode:null, hub:null, spin:0}, svg = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
  const leave = () => { try{ if(BKR.on) beakerToggle(false); }catch(e){} try{ navLeave(); navGo('home'); if(LAB.on) labStop(); }catch(e){ console.error(e); } };
  const MODES = [
    ['explore', 'Explore', 'Build molecules, experiment with atoms, and understand bonding.', [
      ['Analyse', '', '', ()=>anaStart()], ['Molecule library', '', '', ()=>openLib()]]],
    ['experiment', 'Experiment', 'Run reactions, use equipment, and explore laboratory simulations.', [
      ['Mix and react', 'Choose any substances and amounts, and see what happens', '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.500 14h9"/>', ()=>mixOpen()],
      ['Labs', 'Titrations, flame tests, batteries: run it and measure it', '<path d="M4 20h16M6 20V9M12 20V4M18 20v-7"/>', ()=>labMenu()],
      ['Quick labs', 'Famous reactions in one tap, with why they happen', '<path d="M13 2.500L5.500 13.500H11l-1 8 8-11.500h-5.500z"/>', ()=>openShowcase()]]],
    ['learn', 'Learn', 'Follow lessons, complete challenges, and practice chemistry.', [
      ['Course', 'Chemistry from the beginning, one short lesson at a time', '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500z"/><path d="M4 20.500A2.500 2.500 0 0 0 6.500 21H20v-3"/>', ()=>courseStart()],
      ['Challenges', 'Predict reactions, or build molecules against the clock', '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>', ()=>gameStart()],
      ['One reaction at a time', 'A quiet view that explains each thing as it happens', '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', ()=>learnMode(true)],
      ['Class', 'Do your teacher\u2019s lessons, or build your own', '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.7 3.500 2.600 3.500 5.500"/>', ()=>clsOpen()]]]];
  const M = k => MODES.find(m=>m[0] === k), tabs = document.createElement('nav'), acts = document.createElement('div'), home = document.createElement('div'), ph = document.createElement('nav');
  tabs.id = 'v2Tabs'; acts.id = 'v2Acts'; home.id = 'v2Home'; ph.id = 'v2Ph'; tabs.setAttribute('aria-label', 'Explore, experiment or learn'); ph.setAttribute('aria-label', 'Explore, experiment or learn'); home.setAttribute('role', 'dialog'); home.setAttribute('aria-label', 'Choose what to do'); home.hidden = true;
  tabs.innerHTML = ph.innerHTML = MODES.map(m=>'<button type="button" class="v2m-'+m[0]+'" data-v2="'+m[0]+'">'+m[1]+'</button>').join('');
  const bar = document.querySelector('.bar'); bar.insertBefore(tabs, bar.querySelector('.brand').nextSibling); bar.insertBefore(acts, el('moreBtn').closest('.more-wrap')); document.body.append(home, ph);
  /* ---------- the pictures on the three cards ---------- */
  function pic(cv, k, yaw){
    const W = cv.clientWidth, H = cv.clientHeight; if(!W || !H) return; const d = Math.min(2, devicePixelRatio||1); if(cv.width !== Math.round(W*d)){ cv.width = Math.round(W*d); cv.height = Math.round(H*d); } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const pitch = 0.26, sc = Math.min(W/250, H/215), C = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)], cam = {yaw, pitch, dist:1e6}, P3 = q => { const x = q.x*C[0] - q.z*C[1], z = q.x*C[1] + q.z*C[0]; return {x:W/2 + x*sc, y:H/2 + (q.y*C[2] - z*C[3])*sc, s:sc, z:q.y*C[3] + z*C[2]}; };
    const shade = (y, r) => { const p = P3({x:0, y, z:0}); g.fillStyle = 'rgba(26,28,32,.10)'; g.beginPath(); g.ellipse(p.x, p.y, r*sc, r*sc*0.27, 0, 0, TAU); g.fill(); };
    if(k === 'explore'){ shade(92, 74); const t = V.mol || (V.mol = mol()), q = t.a.map(a=>Object.assign({a}, P3(a))), L = [];
      q.forEach(p=>L.push([p.z, ()=>{ const r = p.a.r*sc, G = g.createRadialGradient(p.x - r*0.35, p.y - r*0.4, r*0.1, p.x, p.y, r), c = p.a.c; G.addColorStop(0, 'rgb('+c.map(v=>Math.round(v + (255 - v)*0.65)).join()+')'); G.addColorStop(0.45, 'rgb('+c.join()+')'); G.addColorStop(1, 'rgb('+c.map(v=>Math.round(v*0.58)).join()+')'); g.fillStyle = G; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); }]));
      t.b.forEach(([i, j, o])=>{ const a = q[i], b = q[j]; L.push([Math.max(a.z, b.z) + 0.1, ()=>{ const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy)||1; for(let n=0;n<o;n++){ const f = (n - (o - 1)/2)*7*sc; [['#7D8798', 5.5], ['#C9D0DB', 2]].forEach(([s, w])=>{ g.strokeStyle = s; g.lineWidth = w*sc; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x - dy/l*f, a.y + dx/l*f); g.lineTo(b.x - dy/l*f, b.y + dx/l*f); g.stroke(); }); } }]); }); L.sort((a, b)=>b[0] - a[0]).forEach(x=>x[1]()); return; }
    if(k === 'experiment'){ shade(98, 92); const glass = {c:[128, 160, 206], k:'glass', a:1, b:0.03}, wall = [[56, -72], [62, -76], [63, -71], [58, -64], [58, 48], [55, 54], [50, 57]], liq = {c:[38, 132, 214], k:'paint', a:0.62};
      m3Begin(g, P3, cam); m3Block([0, 76, 0], 74, 60, 78, 64, 30, 'white'); m3Lathe([0, 59, 0], [[0, 0], [62, 0], [62, 4]], 'dark', {seg:40}); m3End(); const s = m3Side(P3, 64); m3Plane(g, P3, [s.n[0]*(s.n[0] ? 78 : 64)*0.985, 77, s.n[1]*(s.n[0] ? 78 : 64)*0.985], [s.r[0], 0, s.r[1]], [0, 1, 0], ()=>{ g.fillStyle = '#E4002B'; g.beginPath(); g.arc(-26, 0, 7, 0, TAU); g.fill(); g.fillStyle = '#1A1C20'; g.beginPath(); g.roundRect(-8, -6, 40, 12, 3); g.fill(); g.fillStyle = '#FFD100'; g.fillRect(-3, -2, 22, 4); });
      m3Begin(g, P3, cam); m3Lathe([0, 0, 0], wall, glass, {seg:40, half:'back'}); m3End(); m3Begin(g, P3, cam); m3Lathe([0, 0, 0], [[55, -12], [55, 50], [50, 54], [0, 54]], liq, {seg:40}); m3Lathe([0, 0, 0], [[0, -12], [55, -12]], {c:[120, 186, 240], k:'glow', a:0.85}, {seg:40}); m3End();
      for(let i=0;i<9;i++){ const a = i*2.4, p = P3({x:Math.cos(a)*(14 + i*3.6), y:42 - i*6, z:Math.sin(a)*(14 + i*3.6)}), r = (2.4 + i % 3)*sc; g.fillStyle = 'rgba(255,255,255,.4)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); g.stroke(); }
      m3Begin(g, P3, cam); m3Rod([-34, 46, 12], [34, 46, -12], 6, 'white', {seg:14}); m3End(); m3Begin(g, P3, cam); m3Lathe([0, 0, 0], wall, glass, {seg:40, half:'front'}); m3End();
      g.strokeStyle = 'rgba(40,58,92,.6)'; g.lineWidth = 1.6; for(let i=0;i<5;i++){ const y = 36 - i*18; g.beginPath(); for(let j=0;j<=5;j++){ const a = -yaw - 1.05 - (i % 2 ? 0.2 : 0.36)*j/5, p = P3({x:Math.cos(a)*58, y, z:Math.sin(a)*58}); j ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke(); } return; }
    shade(84, 88); const T = [['H', 1, [0, 114, 206], '#fff', -46, 30, -10], ['O', 8, [228, 0, 43], '#fff', 46, 30, -10], ['Na', 11, [255, 209, 0], '#1A1C20', 0, -42, -10]].map(t=>Object.assign([...t], {z:P3({x:t[4], y:t[5], z:t[6]}).z})).sort((a, b)=>b.z - a.z);
    T.forEach(([s, n, c, ink, x, y, z])=>{ m3Begin(g, P3, cam); m3Block([x, y, z], 41, 14, 41, 14, 70, {c, k:'paint'}); m3End(); m3Plane(g, P3, [x, y, z - 14.5], [1, 0, 0], [0, 1, 0], ()=>{ g.fillStyle = 'rgb('+c.join()+')'; g.fillRect(-40.5, -34.5, 81, 69); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 40px Spectral, Georgia, serif'; g.fillText(s, 0, 5); g.font = '600 12px Spectral, Georgia, serif'; g.fillText(n, -28, -24); }); });
  }
  /* caffeine, laid flat and tilted towards you */
  function mol(){
    const R = 34, p = (a, r, c) => [c + Math.cos(a)*r, Math.sin(a)*r], six = [0, 1, 2, 3, 4, 5].map(i=>p(i*Math.PI/3 + Math.PI/6, R, -14)), N = [72, 110, 226], O = [228, 48, 48], K = [84, 92, 106], H = [232, 236, 242], A = [], B = [], put = (x, y, z, c, r) => A.push({x, y, z, c, r}) - 1;
    const r6 = [K, N, K, N, K, K]; six.forEach(([x, y], i)=>put(x, y, 0, r6[i], 11.5)); [0, 1, 2, 3, 4, 5].forEach(i=>B.push([i, (i + 1) % 6, i === 5 ? 2 : 1]));
    const n1 = put(49, 29, 0, N, 11.5), c8 = put(68, 0, 0, K, 11.5), n2 = put(49, -29, 0, N, 11.5); B.push([0, n1, 1], [n1, c8, 1], [c8, n2, 2], [n2, 5, 1]);
    const out = (i, c, k, o) => { const x = A[i].x + 14, l = Math.hypot(x, A[i].y), q = put(A[i].x + x/l*30, A[i].y + A[i].y/l*30, 0, c, k); B.push([i, q, o]); return q; }; out(2, O, 11.5, 2); out(4, O, 11.5, 2);
    const me = (i, dx, dy) => { const c = put(A[i].x + dx*30, A[i].y + dy*30, 0, K, 11.5); B.push([i, c, 1]); for(let h=0;h<3;h++){ const a = h*TAU/3, q = put(A[c].x + dx*9 - dy*18*Math.cos(a), A[c].y + dy*9 + dx*18*Math.cos(a), 18*Math.sin(a), H, 7.5); B.push([c, q, 1]); } }; me(1, 0, 1); me(3, -1, 0); me(n1, 0.35, 0.94); const h8 = put(90, 0, 0, H, 7.5); B.push([c8, h8, 1]);
    const t = 0.55, mx = 8; A.forEach(a=>{ const x = (a.x - mx)*1.02, y = a.y*1.02, z = a.z*1.02; a.x = x; a.y = y*Math.cos(t) - z*Math.sin(t); a.z = y*Math.sin(t) + z*Math.cos(t); }); return {a:A, b:B};
  }
  const drawAll = () => home.querySelectorAll('canvas').forEach(c=>{ try{ pic(c, c.dataset.k, 0.42); }catch(e){ console.error(e); } });
  function spin(card){ const c = card.querySelector('canvas'); if(!c || c._on || matchMedia('(prefers-reduced-motion:reduce)').matches) return; c._on = true; const t0 = performance.now(); const go = t => { if(!c.isConnected || home.hidden) { c._on = false; return; } const over = card.matches(':hover'), e = Math.sin(Math.min(1, (t - t0)/2600)*Math.PI*2)*0.42; pic(c, c.dataset.k, 0.42 + e); if(t - t0 < 2600) requestAnimationFrame(go); else { c._on = false; pic(c, c.dataset.k, 0.42); } }; requestAnimationFrame(go); }
  /* ---------- home, and the choices inside Experiment and Learn ---------- */
  function show(hub){
    V.hub = hub || null; const m = hub && M(hub); home.className = m ? 'v2-hub v2m-'+hub : ''; home.hidden = false; V.from = document.activeElement;
    home.innerHTML = '<div class="v2-in">'+(m ? '<h2>'+m[1]+'</h2><p class="v2-sub">'+m[2]+'</p><div class="v2-rows">'+m[3].map((a, i)=>'<button type="button" class="v2-row" data-v2a="'+hub+':'+i+'"><i>'+svg(a[2])+'</i><span><b>'+a[0]+'</b><span>'+a[1]+'</span></span></button>').join('')+'</div><div class="v2-foot"><button type="button" data-v2="home">\u2039 Back</button><button type="button" data-v2="bench">Go to the bench</button></div>'
      : '<h2>Bonding Sandbox</h2><p class="v2-sub">Real molecules in 3D. What would you like to do?</p><div class="v2-cards">'+MODES.map(c=>'<button type="button" class="v2-card v2m-'+c[0]+'" data-v2="'+c[0]+'"><canvas data-k="'+c[0]+'" aria-hidden="true"></canvas><div><b>'+c[1]+'</b><span>'+c[2]+'</span></div></button>').join('')+'</div><div class="v2-foot"><a href="/about.html">About &amp; privacy</a></div>')+'</div>';
    home.scrollTop = 0; drawAll(); home.querySelectorAll('.v2-card').forEach(c=>c.addEventListener('pointerenter', ()=>spin(c))); const b = home.querySelector('button'); if(b) b.focus({preventScroll:true, focusVisible:false});
  }
  function hide(){ home.hidden = true; V.hub = null; }
  function mark(k){
    V.mode = k; MODES.forEach(m=>document.body.classList.toggle('v2-'+m[0], m[0] === k)); [tabs, ph].forEach(n=>[...n.children].forEach(b=>{ const on = b.dataset.v2 === k; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }));
    acts.innerHTML = k ? M(k)[3].map((a, i)=>'<button type="button" data-v2a="'+k+':'+i+'">'+a[0]+'</button>').join('') : '';
    /* Experiment starts with its reactions and equipment open */
    if(k === 'experiment' && L3.open && L3.open.gear == null){ L3.open.gear = 1; try{ renderLeft3D(); }catch(e){} }
    PH.build = !!k && k !== 'experiment' && isPhone(); try{ phSync(); }catch(e){}
  }
  function go(k){
    if(k === 'home'){ show(); return; } if(k === 'bench'){ hide(); return; }
    if(V.mode !== k) leave(); mark(k); try{ localStorage.setItem('bondingbench.v2mode', k); }catch(e){}
    if(k === 'explore'){ leave(); hide(); } else show(k);
  }
  function act(s){ const [k, i] = s.split(':'); leave(); if(V.mode !== k) mark(k); hide(); if(isPhone()) PH.build = false; try{ M(k)[3][+i][3](); }catch(e){ console.error(e); } try{ phSync(); }catch(e){} }
  document.addEventListener('click', ev=>{ const a = ev.target.closest && ev.target.closest('[data-v2a]'), b = !a && ev.target.closest && ev.target.closest('[data-v2]'); if(a) act(a.dataset.v2a); else if(b) go(b.dataset.v2); else if(ev.target.closest && ev.target.closest('.bar .brand') && !ev.target.closest('a,button')) show(); });
  document.addEventListener('keydown', ev=>{ if(home.hidden) return; ev.stopPropagation(); if(ev.key === 'Escape'){ if(V.hub) show(); else if(V.mode) hide(); } }, true);
  addEventListener('resize', ()=>{ if(!home.hidden) drawAll(); });
  try{ if(document.fonts) document.fonts.ready.then(()=>{ if(!home.hidden) drawAll(); }); }catch(e){}
  /* on a phone the course and the one-reaction view are sheets under the box, so the box stays in the middle */
  const under = f => function(){ const r = f.apply(this, arguments); if(isPhone() && (CRS.on || LEARN.on)){ L3.shiftX = 0; const d = el(CRS.on ? 'courseDock' : 'learnDock'), c = el('c3d').getBoundingClientRect(), o = d && !d.hidden && !d.classList.contains('collapsed') ? Math.max(0, c.bottom - d.getBoundingClientRect().top) : 0, y = Math.round(Math.min(o, c.height*0.6)/2); L3.shiftY = y; if(Math.abs((V.y || 0) - y) > 12){ V.y = y; try{ l3FitView(true); }catch(e){} } } else if(V.y){ V.y = 0; L3.shiftY = 0; } return r; }; renderCourse = under(renderCourse); renderLearnDock = under(renderLearnDock);
  helloStart = () => {};   /* the three cards take the place of the welcome card */
  window.__v2 = {go, act, show, hide, V};
  /* a shared bench, a lesson or a class link goes straight where it points */
  if(/[#&](s|exp|join|set|access_token|error_description)=/.test(V.hash)){ mark(/[#&]s=/.test(V.hash) ? 'explore' : 'learn'); return; }
  mark(null); show();
})();
