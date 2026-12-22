/* whenever an equation is on show, at any moment of the reaction, it is the textbook one; and permanganate in acid ends as Mn2+ */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = () => {};
const a = new Function(src+`;return {L3, l3Step, MIX, mixReact, labStart, mixStoichHTML, mixUnitTally, mixSplit, spK, l3Bonds, EL};`)(); a.L3.on = true; let bad = 0; const only = process.argv[2];
const fail = (...x) => { bad++; console.log('WRONG', ...x); };
/* a copper ion that is holding a hydroxide when the count is taken is still copper(II) in solution */
{ const r = (f, n, x, y) => ({k:/\|/.test(f) ? f : a.spK(f), L:{f:n, n:''}, a:x, b:y}), sp = a.mixSplit([r('CuO', 'CuO (s)', 3, 0), r('H2SO4', 'H2SO4', 4, 0), r(a.spK('Cu', 2), 'Cu\u00b2\u207a', 0, 2), r(a.spK('CuOH', 1), 'CuHO\u207a', 0, 1), r(a.spK('SO4', -2), 'SO4\u00b2\u207b', 0, 1), r(a.spK('HSO4', -1), 'HSO4\u207b', 0, 3), r('H2O', 'H2O', 40, 42)]);
  if(!sp || sp.R.length !== 1 || Math.abs(sp.R[0].n - 3) > 1e-6) fail('CuOH+ in acid', JSON.stringify(sp && sp.R.map(x=>[x.n, [...x.m]]))); }
const M = [
  [[['copper(II) oxide', 3], ['sulfuric acid', 4]], 'CuO(s) + H2SO4(aq) \u2192 CuSO4(aq) + H2O(l)', {'Cu\u00b2\u207a':3, 'HO\u207b':undefined, 'HSO4\u207b':undefined, 'SO4\u00b2\u207b':4, 'H3O\u207a':2}],
  [[['copper(II) oxide', 5], ['sulfuric acid', 3]], 'CuO(s) + H2SO4(aq) \u2192 CuSO4(aq) + H2O(l)', {'Cu\u00b2\u207a':3, 'CuO (s)':2, 'SO4\u00b2\u207b':3}],
  [[['copper(II) carbonate', 3], ['sulfuric acid', 4]], 'CuCO3(s) + H2SO4(aq) \u2192 CuSO4(aq) + CO2(g) + H2O(l)'],
  [[['iron(III) oxide', 2], ['sulfuric acid', 7]], 'Fe2O3(s) + 3 H2SO4(aq) \u2192 Fe2(SO4)3(aq) + 3 H2O(l)'],
  [[['potassium permanganate', 2], ['hydrogen peroxide', 5], ['sulfuric acid', 4]], /2 MnO4\S* \+ 5 H2O2|5 H2O2.* \+ 2 (K?MnO4)|2 KMnO4.*5 H2O2/, {'Mn\u00b2\u207a':2, O2:5}],
  [[['potassium permanganate', 1], ['iron(II) sulfate', 5], ['sulfuric acid', 8]], /5 Fe/, {'Mn\u00b2\u207a':1, 'Fe\u00b3\u207a':5}],
  [[['copper(II) oxide', 3]], null, {'CuO (s)':3}], [[['copper(II) oxide', 4], ['hydrochloric acid', 4]], 'CuO(s) + 2 HCl(aq) \u2192 CuCl2(aq) + H2O(l)', {'CuO (s)':2, 'Cu\u00b2\u207a':2}], [[['zinc oxide', 4], ['sulfuric acid', 2]], 'ZnO(s) + H2SO4(aq) \u2192 ZnSO4(aq) + H2O(l)', {'ZnO (s)':2, 'Zn\u00b2\u207a':2}],
  /* concentrated acid chars sugar; with water about it does not: the sugar stays whole, or the acid splits it into glucose and fructose */
  [[['sucrose', 1], ['sulfuric acid', 11]], 'C12H22O11(s) \u2192 12 C(s) + 11 H2O(l)', {C12H22O11:undefined, H:undefined, HO:undefined}, 'dry'], [[['sucrose', 1], ['sulfuric acid', 5]], null, {'C (s)':undefined}],
  /* too little citric acid: it stops, with the acid as the limiting reactant and baking soda left over */
  [[['sodium bicarbonate', 8], ['citric acid', 2]], '3 NaHCO3(aq) + C6H8O7(aq) \u2192 Na3C6H5O7(aq) + 3 CO2(g) + 3 H2O(l)', {'CHO3\u207b':2, 'CO2':6, 'C6H5O7\u00b3\u207b':2}],
  [[['sodium bicarbonate', 3], ['citric acid', 2]], '3 NaHCO3(aq) + C6H8O7(aq) \u2192 Na3C6H5O7(aq) + 3 CO2(g) + 3 H2O(l)', {'CHO3\u207b':undefined, 'CO2':3}],
  [[['potassium permanganate', 2], ['hydrochloric acid', 16]], '2 KMnO4(aq) + 16 HCl(aq) \u2192 2 MnCl2(aq) + 2 KCl(aq) + 5 Cl2(g) + 8 H2O(l)', {'Mn\u00b2\u207a':2}],
  [[['acetic acid', 5], ['ethanol', 5], ['sulfuric acid', 1]], 'C2H4O2 + C2H6O \u2192 C4H8O2 + H2O', {}, 'dry']];
M.forEach(([rows, eq, end, dry], i)=>{ if(only != null && +only !== i) return; a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = dry ? rows : rows.concat([['water', 40]]); a.MIX.K = rows[0][0] === 'acetic acid' ? 350 : 310; a.MIX.stir = true; a.mixReact(); let n = 0; const odd = new Set(), done = () => { const T = {}; for(const x of a.mixUnitTally().values()) T[x.L.f] = x.c; return (n > 8 && !/still reacting/.test(a.mixStoichHTML()) || !eq) && (!end || Object.keys(end).every(f=>T[f] === end[f])); };
  const held = () => a.L3.atoms.filter(x=>x.ion === 2 && a.l3Bonds(x).some(b=>b.type === 'ionic')).length; let was = held();
  for(let k=0;k<60*70 && !(k > 1800 && done());k++){ const at = dry ? a.L3.atoms.filter(x=>a.EL[x.e].z > 1).map(x=>[x, x.x, x.y, x.z]) : []; clock += 16.7; a.l3Step(1/60); for(const [x, X, Y, Z] of at) if(Math.hypot(x.x - X, x.y - Y, x.z - Z) > 45){ fail('an atom jumped', a.EL[x.e].sym, Math.round(Math.hypot(x.x - X, x.y - Y, x.z - Z))+' pm at '+(k/60).toFixed(1)+' s'); break; } if(!i){ const h = held(); if(was - h > 1) fail(was - h, 'coppers let go in the same frame'); was = h; } if(k%15) continue; const t = a.mixStoichHTML().replace(/<\/p>/g, ' || ').replace(/<[^>]+>/g, ''), m = /(Overall|Equation)\*?(?! still| appears)(.*?) \|\|/.exec(t); if(!m) continue; n++; const e = m[2].replace(/\s*(gives out|takes in).*/, '').trim(); if(m[1] === 'Overall' || !eq || !(eq.test ? eq.test(e) : e === eq)) odd.add(m[1]+' '+e); }
  if(i === 11){ const t = a.mixStoichHTML().replace(/<[^>]+>/g, ''); for(const w of ['C6H8O7 ran out first', '2 NaHCO3 (its HCO3\u207b) left over', 'Na3C6H5O722100%']) if(!t.includes(w)) fail('panel lacks', w, t); }
  if(!i){ const t = a.mixStoichHTML().replace(/<\/(p|tr)>/g, '\n').replace(/<\/t[dh]>/g, '|').replace(/<[^>]+>/g, ''); for(const w of ['CuSO4|3|3|100%|', 'H2O|3|3|100%|', 'CuO (s) + 2 H\u207a \u2192 Cu\u00b2\u207a + H2O']) if(!t.includes(w)) fail('panel lacks', w, t); }
  const T = {}; for(const x of a.mixUnitTally().values()) T[x.L.f] = x.c; if(eq ? !n || odd.size : n && rows[0][0] !== 'sucrose') fail(rows.map(r=>r[1]+' '+r[0]).join(' + '), n+' shown', [...odd].slice(0, 3).join(' ; '), JSON.stringify(T));
  /* every carbon is charcoal or was burned by the hot acid, with two SO2 for each CO2 */
  if(rows[0][0] === 'sucrose' && dry && ((T['C (s)']||0) + (T.CO2||0) !== 12 || (T['C (s)']||0) < 7 || (T.SO2||0) + (T.H2SO3||0) !== 2*(T.CO2||0))) fail('charcoal and fumes', JSON.stringify(T));
  if(rows[0][0] === 'sucrose' && !dry && !(T.C12H22O11 === 1 || T.C6H12O6 === 2)) fail('sucrose neither whole nor split in two', JSON.stringify(T));
  if(end) for(const f in end) if(T[f] !== end[f]) fail(rows[0][0], f, 'expected', end[f], 'got', JSON.stringify(T)); });
console.log(bad ? bad+' wrong' : 'moments ok'); process.exit(bad ? 1 : 0);
