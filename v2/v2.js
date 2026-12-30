/* Bonding Sandbox v2: Explore, Experiment, Learn. Everything each one opens is the main site's own. */
(function(){
  const V = {hash:window.__v2hash || location.hash, mode:null, was:null, secs:{}, hub:null, spin:0};
  const leave = () => { try{ if(BKR.on) beakerToggle(false); }catch(e){} try{ navLeave(); navGo('home'); if(LAB.on) labStop(); }catch(e){ console.error(e); } };
  const MODES = [
    ['explore', 'Explore', 'Build molecules, experiment with atoms, and understand bonding.', [
      ['Analyse', '', '', ()=>anaStart()], ['Molecule library', '', '', ()=>openLib()]]],
    ['experiment', 'Experiment', 'Run reactions, use equipment, and explore laboratory simulations.', [
      ['Mix and react', 'Choose any substances and amounts, and see what happens', 'mix', ()=>mixOpen()],
      ['Labs', 'Titrations, flame tests, batteries: run it and measure it', 'labs', ()=>labMenu()],
      ['Quick labs', 'Famous reactions in one tap, with why they happen', 'quick', ()=>openShowcase()]]],
    ['learn', 'Learn', 'Follow lessons, complete challenges, and practice chemistry.', [
      ['Course', 'Chemistry from the beginning, one short lesson at a time', 'course', ()=>courseStart()],
      ['Challenges', 'Predict reactions, or build molecules against the clock', 'challenge', ()=>gameStart()],
      ['One reaction at a time', 'A quiet view that explains each thing as it happens', 'one', ()=>learnMode(true)],
      ['Class', 'Do your teacher\u2019s lessons, or build your own', 'class', ()=>clsOpen()]]]];
  const M = k => MODES.find(m=>m[0] === k), tabs = document.createElement('nav'), acts = document.createElement('div'), home = document.createElement('div'), ph = document.createElement('nav');
  tabs.id = 'v2Tabs'; acts.id = 'v2Acts'; home.id = 'v2Home'; ph.id = 'v2Ph'; tabs.setAttribute('aria-label', 'Explore, experiment or learn'); ph.setAttribute('aria-label', 'Explore, experiment or learn'); home.setAttribute('role', 'dialog'); home.setAttribute('aria-label', 'Choose what to do'); home.hidden = true;
  tabs.innerHTML = ph.innerHTML = MODES.map(m=>'<button type="button" class="v2m-'+m[0]+'" data-v2="'+m[0]+'">'+m[1]+'</button>').join('');
  const bar = document.querySelector('.bar'); bar.insertBefore(tabs, bar.querySelector('.brand').nextSibling); bar.insertBefore(acts, el('moreBtn').closest('.more-wrap')); document.body.append(home, ph);
  const drawAll = () => home.querySelectorAll('canvas').forEach(c=>{ try{ V2P.draw(c, c.dataset.k, 0.42); }catch(e){ console.error(e); } });
  function spin(card){ const c = card.querySelector('canvas'); if(!c || c._on || matchMedia('(prefers-reduced-motion:reduce)').matches) return; c._on = true; const t0 = performance.now(); const go = t => { if(!c.isConnected || home.hidden) { c._on = false; return; } const over = card.matches(':hover'), e = Math.sin(Math.min(1, (t - t0)/2600)*Math.PI*2)*0.42; V2P.draw(c, c.dataset.k, 0.42 + e); if(t - t0 < 2600) requestAnimationFrame(go); else { c._on = false; V2P.draw(c, c.dataset.k, 0.42); } }; requestAnimationFrame(go); }
  /* ---------- home, and the choices inside Experiment and Learn ---------- */
  function show(hub){
    V.hub = hub || null; const m = hub && M(hub); home.className = m ? 'v2-hub v2m-'+hub : ''; home.hidden = false; V.from = document.activeElement;
    const card = (cls, at, k, t, d) => '<button type="button" class="v2-card '+cls+'" '+at+'><canvas data-k="'+k+'" aria-hidden="true"></canvas><div><b>'+t+'</b><span>'+d+'</span></div></button>';
    home.innerHTML = '<div class="v2-in">'+(m ? '<h2>'+m[1]+'</h2><p class="v2-sub">'+m[2]+'</p><div class="v2-cards n'+m[3].length+'">'+m[3].map((a, i)=>card('', 'data-v2a="'+hub+':'+i+'"', a[2], a[0], a[1])).join('')+'</div><div class="v2-foot"><button type="button" data-v2="home">\u2039 Back</button><button type="button" data-v2="bench">Go to the bench</button></div>'
      : '<h2>Bonding Sandbox</h2><p class="v2-sub">Real molecules in 3D. What would you like to do?</p><div class="v2-cards">'+MODES.map(c=>card('v2m-'+c[0], 'data-v2="'+c[0]+'"', c[0], c[1], c[2])).join('')+'</div><div class="v2-foot"><a href="/about.html">About &amp; privacy</a></div>')+'</div>';
    home.scrollTop = 0; drawAll(); home.querySelectorAll('.v2-card').forEach(c=>c.addEventListener('pointerenter', ()=>spin(c))); const b = home.querySelector('button'); if(b) b.focus({preventScroll:true, focusVisible:false});
  }
  function hide(){ home.hidden = true; V.hub = null; }
  function mark(k){
    V.mode = k; MODES.forEach(m=>document.body.classList.toggle('v2-'+m[0], m[0] === k)); [tabs, ph].forEach(n=>[...n.children].forEach(b=>{ const on = b.dataset.v2 === k; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }));
    acts.className = k ? 'v2m-'+k : ''; acts.innerHTML = k ? M(k)[3].map((a, i)=>'<button type="button" data-v2a="'+k+':'+i+'">'+a[0]+'</button>').join('') : '';
    /* Explore starts with its molecules open, Experiment with its equipment; each keeps the sections you left open in it */
    if(k && k !== V.was){ const o = L3.open || (L3.open = {}); if(V.was) V.secs[V.was] = Object.assign({}, o); const w = V.secs[k] || Object.assign({}, o, {mol:k === 'explore' ? 1 : 0, gear:k === 'experiment' ? 1 : 0}); for(const q in o) delete o[q]; Object.assign(o, w); V.was = k; try{ renderLeft3D(); }catch(e){} }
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
  /* Search: Search sits by More, says where things are here, and opens the way in that has them */
  bar.insertBefore(el('helpBtn'), el('moreBtn').closest('.more-wrap'));
  FINDER.forEach(g=>g[1].forEach(r=>{ const w = r[3] || '', f = r[4], need = /Left panel . (Equipment|Reactions)/.test(w) && !/Labs/.test(w) ? 'experiment' : /periodic table|More to try/.test(w) ? 'explore' : '';
    r[3] = w.replace(/^Top bar . (Labs|Quick labs)/, 'Experiment \u2192 $1').replace('Labs \u2192 Mix and react', 'Mix and react').replace(/^Top bar . Class/, 'Learn \u2192 Class').replace(/^Top bar . Analyse/, 'Explore \u2192 Analyse').replace(/^Top bar . Calculator/, 'More \u2192 Calculator').replace(/^Top bar . More/, 'More');
    r[4] = () => { if(need && V.mode !== need) mark(need); f(); }; }));
  helloStart = () => {};   /* the three cards take the place of the welcome card */
  window.__v2 = {go, act, show, hide, V};
  /* a shared bench, a lesson or a class link goes straight where it points */
  if(/[#&](s|exp|join|set|access_token|error_description)=/.test(V.hash)){ mark(/[#&]s=/.test(V.hash) ? 'explore' : 'learn'); return; }
  mark(null); show();
})();
