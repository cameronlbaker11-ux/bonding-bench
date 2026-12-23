/* Molecules as plain graphs, for the reference reactions: read a SMILES, change it the way a reaction does, and tell whether two are the same.
   It shares nothing with the page's own reader. An atom is {e, h, q, nb:[neighbours], o:{neighbour:bond order}, ar}. */
const VAL = {B:[3], C:[4], N:[3, 5], O:[2], P:[3, 5], S:[2, 4, 6], F:[1], Cl:[1], Br:[1], I:[1], Si:[4]};
const atomsOf = f => { const st = [{}]; let m; const re = /([A-Z][a-z]?)(\d*)|\(|\)(\d*)/g; while((m = re.exec(f))){ const top = st[st.length-1]; if(m[0] === '(') st.push({}); else if(m[0][0] === ')'){ const g = st.pop(), n = +m[3] || 1, t = st[st.length-1]; for(const e in g) t[e] = (t[e]||0) + g[e]*n; } else top[m[1]] = (top[m[1]]||0) + (+m[2] || 1); } return st[0]; };
const keyFrom = (c, q) => Object.keys(c).filter(e=>c[e]).sort().map(e=>e+c[e]).join('')+'|'+(q||0);
const canon = k => { const [f, q] = k.split('|'); return keyFrom(atomsOf(f), +q||0); };
const parse = s => { const at = [], st = [], ring = {}; let prev = -1, ord = 0, m; const re = /\[[^\]]+\]|Cl|Br|[BCNOPSFIbcnops]|[=#:\-\/\\.()]|%\d\d|\d/g;
  const tie = (i, j, o) => { at[i].nb.push(j); at[j].nb.push(i); at[i].o[j] = at[j].o[i] = o; };
  while((m = re.exec(s))){ const t = m[0];
    if(t === '(') st.push(prev); else if(t === ')') prev = st.pop(); else if(t === '=') ord = 2; else if(t === '#') ord = 3; else if(/^[-:\/\\]$/.test(t)) ord = 0; else if(t === '.'){ prev = -1; ord = 0; }
    else if(/^(%\d\d|\d)$/.test(t)){ if(ring[t]){ const [i, o] = ring[t]; tie(prev, i, Math.max(ord || 1, o || 1)); delete ring[t]; } else ring[t] = [prev, ord]; ord = 0; }
    else { let e, h = null, q = 0, ar = false; if(t[0] === '['){ const b = t.match(/^\[\d*([A-Z][a-z]?|[bcnops])(?:@+)?(?:(H)(\d*))?([+-]+\d*|[+-]\d+)?\]$/); if(!b) return null; ar = /^[a-z]/.test(b[1]); e = b[1][0].toUpperCase()+b[1].slice(1); h = b[2] ? +(b[3] || 1) : 0; if(b[4]) q = /\d/.test(b[4]) ? parseInt(b[4].replace(/([+-])\D*(\d+)/, '$1$2')) : (b[4][0] === '+' ? 1 : -1)*b[4].length; }
      else { ar = /^[a-z]/.test(t); e = t[0].toUpperCase()+t.slice(1); }
      at.push({e, h, q, ar, nb:[], o:{}, sub:h == null}); const i = at.length - 1; if(prev >= 0) tie(prev, i, ord || 1); prev = i; ord = 0; } }
  for(const x of at) if(x.sub){ const v = Object.values(x.o).reduce((p, o)=>p + o, 0); if(x.ar) x.h = x.e === 'C' ? Math.max(0, 3 - x.nb.length - (v > x.nb.length ? 1 : 0)) : 0; else { const V = (VAL[x.e]||[0]).find(u=>u >= v); x.h = V == null ? 0 : V - v; } }
  at.forEach(x=>delete x.sub); return at; };
const copy = g => g.map(x=>({e:x.e, h:x.h, q:x.q||0, ar:x.ar, nb:x.nb.slice(), o:Object.assign({}, x.o)}));
/* separate molecules */
const parts = at => { const seen = new Set(), out = []; at.forEach((_, i)=>{ if(seen.has(i)) return; const l = [i]; seen.add(i); for(const u of l) for(const v of at[u].nb) if(!seen.has(v)){ seen.add(v); l.push(v); } const id = new Map(l.map((x, k)=>[x, k])); out.push(l.map(x=>{ const a = at[x], o = {}; a.nb.forEach(y=>{ o[id.get(y)] = a.o[y]; }); return Object.assign({}, a, {nb:a.nb.map(y=>id.get(y)), o}); })); }); return out; };
const comp = g => { const c = {}; for(const x of g){ c[x.e] = (c[x.e]||0) + 1; if(x.h) c.H = (c.H||0) + x.h; } return c; };
const key = g => keyFrom(comp(g), g.reduce((t, x)=>t + (x.q||0), 0));
/* the shape, whatever order the atoms come in. Hydrogens on N, O, S and P are left out: an acid and its ion have the same skeleton */
const hash = s => { let h = 5381; for(let i=0;i<s.length;i++) h = (h*33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const skeleton = g => { let L = g.map(x=>x.e+(x.e === 'C' ? x.h : '')); for(let k=0;k<Math.min(8, g.length);k++) L = g.map((x, i)=>hash(L[i]+'('+x.nb.map(j=>L[j]).sort().join(',')+')')); return hash(L.sort().join('.')); };
const mol = s => typeof s === 'string' ? parse(s) : s, spec = s => parts(mol(s)).map(g=>({k:key(g), sk:skeleton(g)}));
/* changes: each gives a new graph */
const cut = (g, i, j) => { g[i].nb = g[i].nb.filter(x=>x !== j); g[j].nb = g[j].nb.filter(x=>x !== i); delete g[i].o[j]; delete g[j].o[i]; }, tie = (g, i, j, o) => { if(!g[i].nb.includes(j)){ g[i].nb.push(j); g[j].nb.push(i); } g[i].o[j] = g[j].o[i] = o; };
const drop = (g, dead) => { const keep = g.map((_, i)=>i).filter(i=>!dead.has(i)), id = new Map(keep.map((x, k)=>[x, k])); return keep.map(i=>{ const a = g[i], o = {}; a.nb.filter(j=>id.has(j)).forEach(j=>{ o[id.get(j)] = a.o[j]; }); return Object.assign({}, a, {nb:a.nb.filter(j=>id.has(j)).map(j=>id.get(j)), o}); }); };
const join = (g, h) => { const n = g.length; return copy(g).concat(copy(h).map(x=>Object.assign(x, {nb:x.nb.map(j=>j + n), o:Object.fromEntries(Object.entries(x.o).map(([j, o])=>[+j + n, o]))}))); };
/* put a group (a SMILES whose first atom makes the bond) on atom i in place of one hydrogen, or of atom x */
const swap = (g0, i, grp, x) => { let g = copy(mol(g0)); const f = grp ? mol(grp) : null; if(x == null) g[i].h--; else cut(g, i, x); if(f){ const n = g.length; g = join(g, f); g[n].h = Math.max(0, g[n].h - 1); tie(g, i, n, 1); } else g[i].h++; return x == null ? g : drop(g, new Set(side(g, x, i))); };
/* the atoms on the far side of x once it is cut from i */
const side = (g, x) => { const l = [x], s = new Set(l); for(const u of l) for(const v of g[u].nb) if(!s.has(v)){ s.add(v); l.push(v); } return l; };
const find = (g, f) => g.map((x, i)=>[x, i]).filter(([x, i])=>f(x, i, g)).map(x=>x[1]);
const dbl = g => { const out = []; g.forEach((x, i)=>x.nb.forEach(j=>{ if(j > i && x.o[j] === 2 && x.e === 'C' && g[j].e === 'C' && !x.ar) out.push([i, j]); })); return out; }, trip = g => { const out = []; g.forEach((x, i)=>x.nb.forEach(j=>{ if(j > i && x.o[j] === 3 && x.e === 'C' && g[j].e === 'C') out.push([i, j]); })); return out; };
/* add A to carbon i and B to carbon j of a multiple bond. A or B may be 'H' */
const addTo = (g0, i, j, A, B) => { let g = copy(g0); const o = g[i].o[j]; g[i].o[j] = g[j].o[i] = o - 1; for(const [k, X] of [[i, A], [j, B]]){ g[k].h++; if(X !== 'H') g = swap(g, k, X); } return g; };
/* an alcohol's carbon, an acid's, an aldehyde's, a ketone's; a halogen and its carbon */
const isCO = (g, i) => g[i].e === 'C' && g[i].nb.some(j=>g[j].e === 'O' && g[i].o[j] === 2), acidC = g => find(g, (x, i)=>isCO(g, i) && x.nb.some(j=>g[j].e === 'O' && x.o[j] === 1 && g[j].nb.length === 1)), hal = g => { const out = []; g.forEach((x, i)=>{ if(/^(F|Cl|Br|I)$/.test(x.e) && x.nb.length === 1) out.push([x.nb[0], i]); }); return out; };
const ohC = g => { const out = []; g.forEach((x, i)=>{ if(x.e === 'O' && x.nb.length === 1 && x.h === 1){ const c = x.nb[0]; if(g[c].e === 'C' && !g[c].ar && !isCO(g, c) && !dbl(g).some(d=>d.includes(c))) out.push([c, i]); } }); return out; };
const carb = g => { const out = []; g.forEach((x, i)=>{ if(x.e === 'C') x.nb.forEach(j=>{ if(g[j].e === 'O' && x.o[j] === 2 && !x.nb.some(k=>k !== j && g[k].e !== 'C')) out.push([i, j]); }); }); return out; };
const heavyC = (g, i) => g[i].nb.filter(j=>g[j].e === 'C').length;
module.exports = {atomsOf, keyFrom, canon, parse, mol, copy, parts, comp, key, skeleton, spec, cut, tie, drop, join, swap, side, find, dbl, trip, addTo, isCO, acidC, hal, ohC, carb, heavyC};
