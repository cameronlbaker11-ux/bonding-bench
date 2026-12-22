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
  l3Build = wrap(l3Build, ()=>{ if(isPhone()) return; const bar = el('l3bar'), sp = bar && bar.querySelector('.l3-speed'); if(!sp) return;
    const rp = bar.querySelector('[data-replay]'), st = bar.querySelector('[data-steptoggle]'), p = document.createElement('button'); if(rp) rp.remove();
    p.type = 'button'; p.dataset.v3pause = '1'; p.className = 'v3-ic'; p.onclick = ev=>{ ev.stopPropagation(); togglePause(); l3BuildTools(); pauseSync(); }; bar.insertBefore(p, sp); if(st){ st.classList.add('v3-ic', 'v3-step'); bar.insertBefore(st, sp); } pauseSync(); });
  togglePause = wrap(togglePause, pauseSync);
  /* when the bar needs two rows, Speed and Temp go down together */
  barFit = wrap(barFit, ()=>{ const bar = el('l3bar'), sp = bar && bar.querySelector('.l3-speed'), t = bar && bar.querySelector('.l3-tempc'); if(!sp || !t || isPhone()) return; let br = bar.querySelector('.v3-br');
    if(!br){ br = document.createElement('i'); br.className = 'v3-br'; bar.insertBefore(br, sp); } br.hidden = true; br.hidden = t.offsetTop <= sp.offsetTop + 8; });

  /* the tools: Move, Delete and Spark; Add H and Cool are under More tools */
  const G0 = L3_TOOL_GROUPS[0][1], G1 = L3_TOOL_GROUPS[1][1], was = [G0.slice(), G1.slice(), L3_TOOLS_MORE.slice()], put = (a, b) => a.splice(0, a.length, ...b), tools = l3BuildTools;
  l3BuildTools = function(){ const ph = isPhone(); put(G0, ph ? was[0] : ['move', 'remove']); put(G1, ph ? was[1] : ['spark']); put(L3_TOOLS_MORE, ph ? was[2] : ['addh', 'cool'].concat(was[2])); return tools.apply(this, arguments); };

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
  const say0 = say; say = function(text, kind){ const hide = kind === 'reaction' && /\u2192/.test(String(text)) && seen(), r = say0.apply(this, arguments); if(hide) el('hud').classList.remove('show'); return r; };

  try{ l3Build(); l3BuildTools(); renderLeft3D(); renderPanel3D(); barFit(); }catch(e){ console.error(e); }
  matchMedia('(max-width:760px)').addEventListener('change', ()=>{ try{ l3Build(); l3BuildTools(); renderLeft3D(); renderPanel3D(); barFit(); }catch(e){ console.error(e); } });
})();
