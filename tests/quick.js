/* The quick labs that use a mix: each one, played as its card plays it, makes what its card says. node tests/quick.js [part/parts] */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{}; global.getComputedStyle = global.getComputedStyle || (()=>({getPropertyValue:()=>'', position:''}));
const a = new Function(src+`;L3.on = true;return {SHOWCASE, SHOWC, L3, l3Step, MIX, mixUnitTally, LAB, kelvin, mixSpark};`)();
const W = [['The barking dog', 'Spark', 12, {'S8':2, 'CO2':8, 'N2':16}], ['Elephant\u2019s toothpaste', null, 45, {'O2':8, 'H2O':32}], ['Sugar into charcoal', null, 20, {'C (s)':12}], ['Baking soda volcano', null, 45, {'C2H3O2\u207b':6}],
  ['Light a gas flame', 'Spark', 30, {'CO2':5, 'H2O':10}], ['Purple to colourless', null, 25, {'Mn\u00b2\u207a':2, 'O2':5}], ['Blue solid turns black', null, 15, {'Cu(OH)\u2082 (s)':3}], ['A solid that will not stay', null, 40, {'Ag\u2082O (s)':2}], ['Bake limestone', null, 4, {'CaCO\u2083 (s)':6}], ['How soap works', null, 3, {'H2O':60}]];
const [p, n] = (process.argv[2] || '0/1').split('/').map(Number); let bad = 0; const was = JSON.stringify(a.MIX.rows);
W.forEach(([t, btn, secs, want], i)=>{ if(i%n !== p) return; const x = a.SHOWCASE.find(q=>q.t === t); if(!x){ bad++; console.log('WRONG no quick lab called', t); return; }
  x.go(); const go = s => { for(let k=0;k<60*s;k++){ clock += 16.7; a.l3Step(1/60); } }; go(btn ? 2 : 0); if(btn) x.tries.find(q=>q[0] === btn)[1](); let T = {}, ok = false;
  for(let s=0;s<secs && !ok;s++){ go(1); T = {}; a.mixUnitTally().forEach(v=>T[v.L.f] = v.c); ok = Object.entries(want).every(([f, c])=>(T[f]||0) >= c); }
  if(!ok){ bad++; console.log('WRONG', t, 'wanted', JSON.stringify(want), 'got', JSON.stringify(T)); } else console.log('ok', t);
  if(a.LAB.on || JSON.stringify(a.MIX.rows) !== was){ bad++; console.log('WRONG', t, 'left the Mix panel changed'); } });
console.log(bad ? bad+' wrong' : 'quick ok'); process.exit(bad ? 1 : 0);
