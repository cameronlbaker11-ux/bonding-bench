/* No acid left beside a base that is much stronger, for tests/ref/judge.js. In water a proton goes over at once, so at the end of any reaction every acid with a pKa
   at least four units below that of a base about must have given its proton up. Written on its own: published pKa values (CRC Handbook, 25 degrees C) and
   the atoms and bonds on the bench, none of the page's chemistry but which solids are insoluble. Where a value depends on what else is in the
   molecule, the acid is taken at its weakest and the base at its weakest, so only what is certain counts. */
const M = require('./mol.js');
const PKA = [['H3O|1', 0], ['H2SO4|0', -3], ['HSO4|-1', 1.99], ['HCl|0', -7], ['HBr|0', -9], ['HI|0', -10], ['HNO3|0', -1.4], ['HClO4|0', -10], ['HClO3|0', -1], ['HF|0', 3.2], ['HCN|0', 9.2], ['H2S|0', 7.0], ['HS|-1', 12.9],
  ['H2CO3|0', 6.35], ['HCO3|-1', 10.33], ['H3PO4|0', 2.15], ['H2PO4|-1', 7.2], ['HPO4|-2', 12.35], ['H2SO3|0', 1.85], ['HSO3|-1', 7.2], ['NH4|1', 9.25], ['HClO|0', 7.5], ['HBrO|0', 8.6], ['HNO2|0', 3.3], ['HSCN|0', 0.9], ['C2H2O4|0', 1.25], ['C2HO4|-1', 4.27],
  ['H2O|0', 15.7], ['HO|-1', 24], ['NH3|0', 35], ['H2|0', 35]];
module.exports = (a, sy) => {
  const K = k => M.keyFrom(M.atomsOf(k.split('|')[0]), +k.split('|')[1]), ACID = new Map(PKA.map(([k, p])=>[K(k), p])), BASE = new Map(PKA.map(([k, p])=>{ const [f, q] = k.split('|'), c = Object.assign({}, M.atomsOf(f)); if(!--c.H) delete c.H; return [M.keyFrom(c, +q - 1), p]; }));
  const nb = x => a.l3Bonds(x).map(b=>[b, a.l3Find(a.l3Other(b, x.id))]).filter(z=>z[1]), cov = x => nb(x).filter(([b])=>b.type === 'covalent');
  /* organic molecules, by what the hydrogen or the lone pair sits on: [weakest it can be as an acid, weakest as a base] */
  const organic = L => { let pa = null, pb = null; const A = p => pa = pa == null ? p : Math.min(pa, p), B = p => pb = pb == null ? p : Math.max(pb, p), n = e => L.filter(x=>sy(x) === e).length, plain = !L.some(x=>/^(F|Cl|Br|I)$/.test(sy(x)));
    for(const x of L){ const e = sy(x), C = cov(x), q = (x.fq||0) + (x.ion||0), H = C.some(([, o])=>sy(o) === 'H'), c = C.map(z=>z[1]).find(o=>sy(o) === 'C');
      if(e === 'O' && c && C.every(([, o])=>o === c || sy(o) === 'H') && C[0][0].order === 1){ const acyl = cov(c).some(([b, o])=>o !== x && sy(o) === 'O' && b.order === 2); if(acyl && H && !q) A(5.1); if(acyl && q === -1 && plain && n('O') === 2) B(3.7); }
      if(e === 'N' && !H && q || e !== 'N') continue; const cs = C.filter(([, o])=>sy(o) === 'C'), sp3 = cs.length && C.every(([b, o])=>b.order === 1 && (sy(o) === 'H' || sy(o) === 'C' && cov(o).length === 4)); if(!sp3) continue; if(q === 1 && H) A(11.3); if(!q && C.length === 3 && n('N') === 1 && !n('O') && plain) B(9.2); }
    return [pa, pb]; };
  /* [acid still there, base still there] that should have met, or null */
  return () => { const {L3} = a, seen = new Set(), U = [], of = new Map(); for(const x of L3.atoms){ if(seen.has(x.id) || x.ads) continue; const L = [x], c = {}; let q = 0; seen.add(x.id); for(let i=0;i<L.length;i++){ const y = L[i]; c[sy(y)] = (c[sy(y)]||0) + 1; q += (y.ion||0) + (y.fq||0); for(const [, o] of cov(y)) if(!seen.has(o.id)){ seen.add(o.id); L.push(o); } } const u = {L, k:M.keyFrom(c, q), q, c}; L.forEach(y=>of.set(y.id, u)); U.push(u); }
    if(U.filter(u=>u.k === K('H2O|0')).length < 6) return null;
    /* what a solid's metal ions hold is not free, but what clings to it beyond that is */
    const done = new Set(), held = new Set(); for(const u of U){ if(done.has(u)) continue; const G = [u]; done.add(u); for(let i=0;i<G.length;i++) for(const y of G[i].L) for(const [b, o] of nb(y)) if(b.type === 'ionic' && a.l3Ppt(y, o) && of.has(o.id) && !done.has(of.get(o.id))){ done.add(of.get(o.id)); G.push(of.get(o.id)); } if(G.length < 2) continue; let z = G.reduce((t, g)=>t + g.q, 0); for(const g of G){ if(g.q < 0 && z <= g.q) z -= g.q; else held.add(g); } }
    let A = null, B = null; for(const u of U){ if(held.has(u) || u.L.some(y=>nb(y).some(([b])=>b.type === 'dative'))) continue; let pa = ACID.has(u.k) ? ACID.get(u.k) : null, pb = BASE.has(u.k) ? BASE.get(u.k) : null; if(pa == null && pb == null && u.c.C) [pa, pb] = organic(u.L); if(pa != null && (!A || pa < A[1])) A = [u, pa]; if(pb != null && (!B || pb > B[1])) B = [u, pb]; }
    return A && B && A[0] !== B[0] && B[1] - A[1] >= 4 ? [A[0].k, B[0].k] : null; }; };
