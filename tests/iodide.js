/* H2O2 with KI: iodide is a catalyst, so all of it must come back and no IO- may be left */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; const ce = console.error; console.error = () => {};
const a = new Function(src+';return {L3,l3Step,MIX,mixReact,labStart,mixUnitTally};')(); a.L3.on = true; a.labStart('mix'); let bad = 0;
for(const [np, ni] of [[8, 4], [5, 4], [4, 6]]){
  a.MIX.mode = 'one'; a.MIX.rows = [['hydrogen peroxide', np], ['potassium iodide', ni], ['water', 24]]; a.MIX.K = 298; a.MIX.stir = true; a.MIX.pow = 'gentle'; a.mixReact();
  let t = {}, s = 0; const done = () => (t['O2']||0) === Math.floor(np/2) && (t['I\u207b']||0) === ni && !t['IO\u207b'];
  for(;s<75 && !(s > 5 && done());s++){ for(let k=0;k<60;k++){ clock += 16.7; a.l3Step(1/60); } t = {}; for(const x of a.mixUnitTally().values()) t[x.L.f] = x.c; }
  const ok = done(); if(!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ')+np+' H2O2 + '+ni+' KI after '+s+' s', ok ? '' : JSON.stringify(t)); }
console.log(bad ? bad+' failed' : 'iodide ok'); process.exit(bad ? 1 : 0);
