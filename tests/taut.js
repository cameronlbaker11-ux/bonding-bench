/* A big molecule stirred in water keeps its shape: no bond between two heavy atoms is wedged open. node tests/taut.js */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{};
const a = new Function(src+`;return {L3, EL, l3Step, l3Find, l3Len, MIX, mixReact, labStart};`)(); a.L3.on = true; let bad = 0;
for(const [m, w] of [['sucrose', 40], ['maltose', 40], ['cholesterol', 0], ['caffeine', 40]]){
  a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = [[m, 1]].concat(w ? [['water', w]] : []); a.MIX.K = 298; a.MIX.stir = true; a.mixReact(); let n = 0, over = 0, worst = 0; const c0 = a.L3.bonds.filter(b=>b.type === 'covalent').length;
  for(let s=0;s<720;s++){ clock += 16.7; a.l3Step(1/60); for(const b of a.L3.bonds){ if(b.type !== 'covalent') continue; const p = a.l3Find(b.a), q = a.l3Find(b.b); if(a.EL[p.e].z === 1 || a.EL[q.e].z === 1) continue; const r = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)/a.l3Len(p, q, b.order); n++; if(r > 1.25) over++; if(r > worst) worst = r; } }
  const ok = over/n < 0.01 && worst < 1.45 && a.L3.bonds.filter(b=>b.type === 'covalent').length === c0; if(!ok) bad++;
  console.log((ok ? 'ok    ' : 'WRONG ')+m+': '+(100*over/n).toFixed(2)+'% of the time a bond is more than a quarter too long, the longest '+worst.toFixed(2)+' times its length');
}
process.exit(bad ? 1 : 0);
