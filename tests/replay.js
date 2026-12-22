/* Replay: a reaction's own moment is cut out, and playing it leaves the bench exactly as it was. node tests/replay.js */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{}; global.getComputedStyle = ()=>({getPropertyValue:()=>''});
const a = new Function(src+`;return {L3, EL, RP, l3Step, l3Find, l3Bonds, rpRecord, rpFrame, rpOpen, rpClose, l3Clear, MIX, mixReact, labStart};`)(); a.L3.on = true; let bad = 0;
const state = () => JSON.stringify([a.L3.atoms.map(x=>[x.id, x.x, x.y, x.z, x.vx, x.ion, x.fq]), a.L3.bonds.map(b=>[b.a, b.b, b.order, b.type]), a.L3.target, a.L3.dist, a.L3.mag, a.L3.simT]);
for(const [rows, K, need] of [[[['ethene', 4], ['bromine', 4]], 310, 'C-Br'], [[['potassium permanganate', 1], ['iron(II) sulfate', 5], ['sulfuric acid', 8], ['water', 40]], 310, 'Mn-O'], [[['hydrochloric acid', 4], ['sodium hydroxide', 4], ['water', 30]], 310, 'H-O']]){
  a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = rows; a.MIX.K = K; a.MIX.stir = true; a.mixReact(); let n = 0, seen = false, why = '';
  for(let k=0;k<60*45 && !(seen && n > 2);k++){ clock += 16.7; a.l3Step(1/60); a.rpRecord(); const C = a.RP.clip; if(!C || C._t) continue; C._t = 1; n++;
    const F = C.F, key = B => new Set(B.filter(b=>b.type === 'covalent').map(b=>[a.EL[(F[0].T.A.find(x=>x.id === b.a)||{}).e]?.sym, a.EL[(F[0].T.A.find(x=>x.id === b.b)||{}).e]?.sym].sort().join('-')+' '+Math.min(b.a, b.b)+' '+Math.max(b.a, b.b))), p = key(F[0].T.B), q = key(F[F.length-1].T.B), ch = [...p].filter(x=>!q.has(x)).concat([...q].filter(x=>!p.has(x)));
    if(!ch.length) why = 'nothing changes in a clip'; if(ch.some(x=>x.startsWith(need.split('-').sort().join('-')+' '))) seen = true; if(F.length < 60) why = 'a clip of only '+F.length+' frames';
    const s0 = state(); a.rpOpen(); for(let j=0;j<700;j++) a.rpFrame(1/60); if(a.RP.play) why = 'it did not reach the end'; a.rpClose(); if(state() !== s0) why = 'the bench was changed by the replay'; }
  if(!n) why = 'no clip'; else if(!seen) why = why || 'never shows '+need; if(why) bad++; console.log((why ? 'WRONG ' : 'ok    ')+rows.map(r=>r[1]+' '+r[0]).join(' + ')+(why ? ': '+why : ': '+n+' clips')); }
a.l3Clear(); if(a.RP.clip || a.RP.F.length){ bad++; console.log('WRONG a cleared bench keeps its replay'); }
process.exit(bad ? 1 : 0);
