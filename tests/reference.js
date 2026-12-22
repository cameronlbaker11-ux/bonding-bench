/* The bench against reference reactions (tests/ref/cases.js and wide.js): the right products, the reactants used, nothing odd left, atoms and charge kept.
   node tests/reference.js [part of parts, as 0/8] [text to pick cases by] */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{};
const a = new Function(src+`;return {EL, L3, l3Step, l3Find, l3Other, l3Bonds, l3Ppt, l3Ignite, MIX, mixReact, labStart, mixUnitTally};`)(); a.L3.on = true;
/* the full suite is 1000 reactions: all of cases.js, filled up from wide.js with an equal share of each kind (small kinds whole), spread evenly through each, none twice. WIDE=1 runs all of wide.js instead */
const full = () => { const base = require('./ref/cases.js'), key = c => c.r.map(x=>String(x[0]).toLowerCase()).sort().join('+')+(c.none ? '!' : ''), had = new Set(base.map(key)), G = {};
  require('./ref/wide.js')((g, id, r, o)=>{ const c = Object.assign({g, id, r, K:310, wet:45}, o), k = key(c); if(had.has(k)) return; had.add(k); (G[g] = G[g] || []).push(c); });
  const L = Object.values(G), take = L.map(()=>0); let left = Math.max(0, 1000 - base.length); while(left > 0 && L.some((x, i)=>take[i] < x.length)) for(let i=0;i<L.length && left;i++) if(take[i] < L[i].length){ take[i]++; left--; }
  return base.concat(...L.map((x, i)=>Array.from({length:take[i]}, (_, j)=>x[Math.floor(j*x.length/take[i])]))); };
const SET2 = process.env.REF2 ? /^(amounts|elements|reduction|heated|solid swap|weak base solid|metal|hydrolysis|redox 2|organic 2)$/ : null; const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), pick = process.argv[3], C = (process.env.WIDE ? (()=>{ const L = []; require('./ref/wide.js')((g, id, r, o)=>L.push(Object.assign({g, id, r, K:310, wet:45}, o))); return L; })() : full()).filter(c=>!SET2 || SET2.test(c.g)).filter(c=>!pick || (c.g+': '+c.id).includes(pick)).filter((_, k)=>k%n === i);
const canon = k => { const [f, q] = k.split('|'), c = {}; f.replace(/([A-Z][a-z]?)(\d*)/g, (m, e, d)=>{ c[e] = (c[e]||0) + (+d || 1); }); return Object.keys(c).sort().map(e=>e+c[e]).join('')+'|'+(q||0); };
const sy = x => a.EL[x.e].sym, /* counted by covalent bonds alone, so an ion is itself whatever holds it: a water shell, a chloride beside it, a solid */
  tally = () => { const m = {}, seen = new Set(); for(const x of a.L3.atoms){ if(seen.has(x.id)) continue; const L = [x], c = {}; let q = 0; seen.add(x.id);
    for(const y of L){ c[sy(y)] = (c[sy(y)]||0) + 1; q += (y.ion||0) + (y.fq||0); for(const b of a.l3Bonds(y)){ if(b.type !== 'covalent') continue; const o = a.l3Find(a.l3Other(b, y.id)); if(o && !seen.has(o.id)){ seen.add(o.id); L.push(o); } } }
    const k = canon(Object.entries(c).map(e=>e.join('')).join('')+'|'+q); m[k] = (m[k]||0) + 1; } return m; };
const solids = () => { const m = {}; for(const b of a.L3.bonds) if(b.type === 'ionic'){ const p = a.l3Ppt(a.l3Find(b.a), a.l3Find(b.b)); if(p) m[p.plain] = (m[p.plain]||0) + 1; } return m; };
const sums = () => { const c = {}; let q = 0; for(const x of a.L3.atoms){ c[sy(x)] = (c[sy(x)]||0) + 1; q += (x.ion||0) + (x.fq||0); } return Object.keys(c).sort().map(e=>e+c[e]).join('')+' '+q; };
/* water, the ions water makes, and what a gas or an acid is on the way through */
const FREE = ['H2O','H3O|1','HO|-1','H2CO3','HCO3|-1','CO2','CO3|-2','H2SO3','HSO3|-1','HSO4|-1','SO4|-2','HPO4|-2','H2PO4|-1','PO4|-3','HS|-1','H2S','N2O4','C2H4O2','C2H3O2|-1','HC2O4|-1','C2O4|-2'].map(canon);
/* a strong acid is ions in water: that is dissolving, not a reaction */
const STRONG = ['HCl|0','Cl|-1','HBr|0','Br|-1','HI|0','I|-1','HNO3|0','NO3|-1','H2SO4|0','HSO4|-1','SO4|-2','HClO4|0','ClO4|-1'].map(canon);
let bad = 0;
for(const c of C){
  a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = c.r.concat(c.wet ? [['water', c.wet]] : []); a.MIX.K = c.K; a.MIX.stir = true; const was = a.L3.atoms[0]; a.mixReact(); const s0 = sums(), t0 = tally(), S0 = solids(), why = [];
  const missing = () => { const t = tally(), s = solids(), out = []; (c.want||[]).forEach(k=>{ if(!((t[canon(k)]||0) > (t0[canon(k)]||0) || t[canon(k)] && !(canon(k) in t0))) out.push('no '+k); }); (c.solid||[]).forEach(f=>{ if(!s[f]) out.push('no solid '+f); }); (c.gone||[]).forEach(k=>{ if(t[canon(k)]) out.push(k+' left '+t[canon(k)]+' of '+(t0[canon(k)]||0)); });
    if(c.n) for(const k in c.n) if((t[canon(k)]||0) !== c.n[k]) out.push(k+' is '+(t[canon(k)]||0)+', not '+c.n[k]);
    if(c.any && !c.any.some(k=>t[canon(k)])) out.push('none of '+c.any.join(' ')); if(c.dissolves && Object.keys(s).length && Object.values(s).reduce((x, y)=>x + y, 0) > 3) out.push('still solid '+JSON.stringify(s));
    if(c.ligand && !a.L3.atoms.some(m=>sy(m) === c.ligand[0] && a.l3Bonds(m).filter(b=>{ const o = a.l3Find(a.l3Other(b, m.id)); return o && sy(o) === c.ligand[1]; }).length >= c.ligand[2])) out.push('no '+c.ligand[0]+'-'+c.ligand[1]); return out; };
  if(a.L3.atoms[0] === was) why.push('a substance here is unknown: nothing was built'); if(!a.L3.atoms.length || Object.keys(t0).length < 1) why.push('nothing on the bench'); const max = c.none ? 18 : c.s || 45; let miss = [], s = 0;
  for(;s<max;s++){ if(s === 1 && c.spark || c.spark && s%8 === 0 && s) a.l3Ignite(a.L3.atoms[0], 300); for(let k=0;k<60;k++){ clock += 16.7; a.l3Step(1/60); } if(!c.none && s > 1){ miss = missing(); if(!miss.length) break; } }
  why.push(...miss); if(sums() !== s0) why.push('atoms or charge changed '+s0+' -> '+sums());
  /* charges no atom can carry (a split peroxide once ended as O3-) */
  { const z = a.L3.atoms.find(x=>{ const q = (x.ion||0) + (x.fq||0), e = sy(x); return e === 'O' && q < -2 || /^(F|Cl|Br|I)$/.test(e) && q < -1 || /^(S|O)$/.test(e) && (x.ion||0) < -2 || q < -4; }); if(z) why.push('impossible charge on '+sy(z)); }
  const t = tally();
  if(c.none){ const okS = (c.ok||[]).concat().map(canon).concat(FREE.slice(0, 3), STRONG); for(const k of new Set([...Object.keys(t), ...Object.keys(t0)])) if(t[k] !== t0[k] && !okS.includes(k)) why.push(k+' '+(t0[k]||0)+' -> '+(t[k]||0)); const S = solids(); if(Object.keys(S0).length && !Object.keys(S).length) why.push('solid gone '+Object.keys(S0)); if(c.g === 'precipitation' && Object.keys(S).length) why.push('made solid '+Object.keys(S)); }
  if(why.length) bad++;
  console.log((why.length ? 'WRONG ' : 'ok    ')+c.g+': '+c.id+' ['+s+' s]'+(why.length ? ' | '+why.join('; ')+' | now '+Object.entries(t).filter(([k])=>k !== 'H2O1|0').map(x=>x.join(':')).join(' ')+' | solids '+Object.entries(solids()).map(x=>x.join(':')).join(' ') : ''));
}
console.log('part '+i+': '+C.length+' cases, '+bad+' wrong'); process.exit(bad ? 1 : 0);
