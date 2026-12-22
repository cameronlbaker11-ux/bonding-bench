/* Bonding Sandbox v3: the same site with less on screen. Things are merged or moved, never removed. Phones keep their own layout. */
(function(){
  const ICON = {pause:'<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1"/><rect x="9.5" y="2.5" width="3" height="11" rx="1"/></svg>', play:'<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M4 2.6v10.8c0 .5.5.8.9.5l8.300-5.400a.6.6 0 0 0 0-1L4.900 2.100c-.4-.3-.9 0-.9.5z"/></svg>'};
  const wrap = (f, after) => function(){ const r = f.apply(this, arguments); try{ after.apply(this, arguments); }catch(e){ console.error(e); } return r; };
  document.body.classList.add('v3');

  /* the top bar: Record is its red dot; the visitor count (only the owner has one) is in More */
  const rec = el('recBtn'); if(rec) rec.setAttribute('aria-label', 'Record the bench as a video');
  moreRender = wrap(moreRender, ()=>{ const c = el('siteCount'), m = el('moreMenu'); if(!c || c.hidden || !m || isPhone()) return; const d = document.createElement('div'); d.className = 'v3-count'; d.innerHTML = c.innerHTML; d.title = c.title; m.append(d); });

  /* the bench toolbar: pause and step sit with Speed; Replay goes with its reaction, in the right panel */
  const pauseSync = () => { const b = document.querySelector('#l3bar [data-v3pause]'); if(!b) return; b.innerHTML = paused ? ICON.play : ICON.pause; b.classList.toggle('on', !!paused); b.setAttribute('aria-pressed', !!paused); b.setAttribute('aria-label', paused ? 'Resume' : 'Pause'); b.title = (paused ? 'Resume' : 'Pause')+' (space)'; };
  /* Stir is a slider like Speed and Temp: all the way left is off, 1 is a gentle stir. M still steps through the strengths */
  let sliding = false;
  const stirNow = () => L3.mix ? l3StirS() : 0, stirText = v => v ? '\u00d7'+v.toFixed(1) : 'Off';
  const stirSlider = (bar, sp) => { const b = bar.querySelector('button.l3-mix'), l = document.createElement('label'), v = stirNow(); if(b) b.remove(); l.className = 'l3-speed v3-stir'; l.dataset.l3 = 'mix'; l.title = 'Stir, so new partners meet. Adds no heat. All the way left is off. (M)';
    l.innerHTML = 'Stir<input type="range" id="v3Stir" min="0" max="3" step="0.1" value="'+v+'" aria-label="Stirring strength"><b>'+stirText(v)+'</b>'; bar.insertBefore(l, sp);
    const i = l.querySelector('input'), show = x => { i.style.setProperty('--pct', (x/3*100)+'%'); i.setAttribute('aria-valuetext', stirText(x)); l.querySelector('b').textContent = stirText(x); }; show(v);
    i.oninput = ()=>{ let x = +i.value; if(x > 0 && x < 0.2) x = 0.2; sliding = true; try{ if(x){ MIX.stirC = x; if(!L3.mix || L3.mixPow !== 'custom') l3MixToggle(true, 'custom'); } else if(L3.mix) l3MixToggle(false); }finally{ sliding = false; } show(stirNow()); };
    i.onchange = ()=>{ if(LAB.on && LAB.kind === 'mix') try{ labRender(); }catch(e){} }; };
  l3Build = (f => function(){ if(!sliding) return f.apply(this, arguments); })(l3Build);   /* a redraw would take the slider out of the hand */
  l3Build = wrap(l3Build, ()=>{ if(isPhone() || sliding) return; const bar = el('l3bar'), sp = bar && bar.querySelector('.l3-speed'); if(!sp) return;
    const rp = bar.querySelector('[data-replay]'), st = bar.querySelector('[data-steptoggle]'), p = document.createElement('button'); if(rp) rp.remove();
    p.type = 'button'; p.dataset.v3pause = '1'; p.className = 'v3-ic'; p.onclick = ev=>{ ev.stopPropagation(); togglePause(); l3BuildTools(); pauseSync(); }; bar.insertBefore(p, sp); if(st){ st.classList.add('v3-ic', 'v3-step'); bar.insertBefore(st, sp); } pauseSync(); stirSlider(bar, sp); barFit(); });
  togglePause = wrap(togglePause, pauseSync);
  /* when the bar needs two rows, Speed and Temp go down together */
  barFit = (f => function(){ const br = document.querySelector('#l3bar .v3-br'); if(br) br.hidden = true; return f.apply(this, arguments); })(barFit);
  barFit = wrap(barFit, ()=>{ const bar = el('l3bar'), sp = bar && bar.querySelector('.l3-speed'), t = bar && bar.querySelector('.l3-tempc'); if(!sp || !t || isPhone()) return; let br = bar.querySelector('.v3-br');
    if(!br){ br = document.createElement('i'); br.className = 'v3-br'; bar.insertBefore(br, sp); } br.hidden = true; br.hidden = t.offsetTop <= sp.offsetTop + 8; });

  /* the tools: Move, Delete and Spark; Add H is under More tools. Cool and Pin are gone, from the number keys and the search too */
  for(const k of ['cool', 'pin']) for(const L of [L3_TOOLS, ...L3_TOOL_GROUPS.map(g=>g[1])]){ const i = L.indexOf(k); if(i >= 0) L.splice(i, 1); }
  for(const g of FINDER) g[1] = g[1].filter(x=>!/^(Pin an atom|Cool one spot)/.test(x[0]));
  for(const g of FINDER) for(const x of g[1]) if(/^Slow down or speed up time/.test(x[0])) x[4] = ()=>{ if(find3D()) findFlash('#l3Speed'); };
  findTool = (f => function(k){ if(L3_TOOLS_MORE.includes(k) && !L3.toolsMore){ L3.toolsMore = true; l3BuildTools(); } return f.apply(this, arguments); })(findTool);
  const G0 = L3_TOOL_GROUPS[0][1], G1 = L3_TOOL_GROUPS[1][1], was = [G0.slice(), G1.slice(), L3_TOOLS_MORE.slice()], put = (a, b) => a.splice(0, a.length, ...b), tools = l3BuildTools;
  l3BuildTools = function(){ const ph = isPhone(); put(G0, ph ? was[0] : ['move', 'remove']); put(G1, ph ? was[1] : ['spark']); put(L3_TOOLS_MORE, ph ? was[2] : ['addh'].concat(was[2])); return tools.apply(this, arguments); };

  /* the left panel: Build first, since typing a name is the quickest way in; what kind of element it is shows on hover */
  const FAM = {'f-m':'metal', 'f-s':'metalloid', 'f-n':'nonmetal', 'f-g':'noble gas'};
  renderLeft3D = wrap(renderLeft3D, ()=>{ const h = el('left3d'), b = h && h.querySelector('.l3-build'); if(!b || isPhone()) return; if(h.firstElementChild !== b) h.insertBefore(b, h.firstElementChild);
    h.querySelectorAll('.l3-table [data-l3add]').forEach(x=>{ const f = Object.keys(FAM).find(k=>x.classList.contains(k)), n = x.getAttribute('aria-label'); if(f && n) x.title = n+', '+FAM[f]; }); });

  /* the right panel: the reaction and its replay, one graph, then what is in the beaker */
  let rxHtml = null;
  renderPanel3D = wrap(renderPanel3D, ()=>{ const host = el('panel3d'), ch = el('l3Charts'); if(!host || !ch) return; let r = el('v3Rx');
    if(!r){ r = document.createElement('div'); r.id = 'v3Rx'; ch.parentNode.insertBefore(r, ch); }
    const x = host.querySelector(':scope > .rx'), h = x ? x.outerHTML+(RP.clip && !isPhone() ? '<button type="button" data-replay="1">Replay</button>' : '') : ''; if(h !== rxHtml){ rxHtml = h; r.innerHTML = h; }
    r.hidden = host.hidden || !h || isPhone(); if(isPhone()) return;
    if(!L3.meas && L3.chart !== 'T' && L3_CHARTS.T) L3.chart = 'T'; ch.classList.toggle('v3-one', !L3.meas); if(ch.hidden && !host.hidden){ ch.hidden = false; } if(!L3.meas && !host.hidden) l3Chart(ch.querySelector('canvas')); });

  /* the message for a reaction is only for when the panel that shows it is out of sight */
  const seen = () => { if(isPhone() || !L3.on || activeTab !== 'bench') return false; renderPanel3D(); const r = el('v3Rx'), b = r && !r.hidden && r.getBoundingClientRect(); if(!b || b.width < 60) return false;
    const pane = r.closest('.pane'), y2 = b.bottom + (r.querySelector('button') ? -20 : 30);   /* the Replay button comes a moment after the equation, just under it */
    return [[0.15, b.top + 14], [0.85, b.top + 14], [0.15, y2], [0.85, y2]].every(([u, y])=>{ const at = document.elementFromPoint(b.left + b.width*u, y); return !!at && pane.contains(at); }); };   /* a lab or the mix window can lie over it */
  const say0 = say; say = function(text, kind){ text = String(text).replace(' Set it with the Custom slider in Mix and react.', isPhone() ? '$&' : '').replace('Press Stir or M again', isPhone() ? '$&' : 'Press M again'); if(sliding) return; const hide = kind === 'reaction' && /\u2192/.test(String(text)) && seen(), r = say0.apply(this, arguments); if(hide) el('hud').classList.remove('show'); return r; };

  /* Forces is the last section of the Bench tab instead of a tab of its own */
  const bench = document.querySelector('.pane[data-pane=bench]'), forces = document.querySelector('.pane[data-pane=forces]'), atom = document.querySelector('.pane[data-pane=atom]'), FG = TAB_GROUPS.findIndex(g=>g.k === 'forces'), FT = TAB_GROUPS[FG], fold = document.createElement('details');
  fold.id = 'v3Forces'; fold.innerHTML = '<summary>Forces</summary>'; bench.after(fold);
  const place = () => { const ph = isPhone(), i = TAB_GROUPS.indexOf(FT); if(ph){ if(i < 0) TAB_GROUPS.splice(FG, 0, FT); atom.before(forces); } else { if(i >= 0) TAB_GROUPS.splice(i, 1); fold.append(forces); } fold.hidden = ph || activeTab !== 'bench'; };
  setTab = (f => function(k){ const go = k === 'forces' && !isPhone(), r = f.call(this, go ? 'bench' : k); fold.hidden = isPhone() || activeTab !== 'bench'; if(go){ fold.open = true; fold.scrollIntoView({block:'start'}); } return r; })(setTab);
  const t0 = activeTab; place(); buildTabs(); setTab(t0);

  try{ l3Build(); l3BuildTools(); renderLeft3D(); renderPanel3D(); barFit(); }catch(e){ console.error(e); }
  matchMedia('(max-width:760px)').addEventListener('change', ()=>{ try{ const t = activeTab; place(); buildTabs(); setTab(t); l3Build(); l3BuildTools(); renderLeft3D(); renderPanel3D(); barFit(); }catch(e){ console.error(e); } });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>setTimeout(barFit, 60));
})();
