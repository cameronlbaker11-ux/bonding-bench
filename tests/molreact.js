/* every row of the molecule reaction table must balance, in atoms and charge, and every molecule in it must be buildable */
const a = new Function(require('./harness.js')+`;return {MR, mrTpl};`)(); let bad = 0;
for(const [r, p, k, o] of a.MR){ const sum = L => { const f = {}; let q = 0; for(const s of L){ const t = a.mrTpl(s); if(!t){ console.log('cannot build', s); bad++; continue; } t.syms.forEach(x=>f[x] = (f[x]||0) + 1); t.chg.forEach(x=>q += x); } return Object.keys(f).sort().map(x=>x+f[x]).join(' ')+' '+q; };
  const A = sum(r), B = sum(p); if(A !== B){ console.log('unbalanced', r.join(' + '), '->', p.join(' + '), '|', A, '|', B); bad++; } if(!o.q && !(o.t && o.eq && o.why && o.dH != null)){ console.log('no words for', r.join(' + ')); bad++; } }
console.log(a.MR.length+' rows, '+bad+' wrong'); process.exit(bad ? 1 : 0);
