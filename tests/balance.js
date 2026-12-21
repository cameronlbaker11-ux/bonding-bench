/* Where reactions settle, against the exact answer worked out here from published energies (OpenStax Chemistry 2e, Appendix G), and which way heating moves them.
   node tests/balance.js [part of parts, as 0/4] */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{};
const a = new Function(src+`;return {L3, l3Step, MIX, mixReact, labStart, mixUnitTally};`)(); a.L3.on = true;
const [i, n] = (process.argv[2] || '0/1').split('/').map(Number), R = 8.314;
/* the average number of the watched molecule at balance: every possible extent weighed by K and by the ways to choose the molecules */
function exact(c, box){ const nu = c.nu, dn = nu.reduce((x, y)=>x + y, 0), T = c.T, lnK = -(c.th[0]*1000 - T*c.th[1])/(R*T) - dn*Math.log(0.083145*T), full = 16/(Math.pow(1.08, 3)*0.6022), one = 1/(0.083145*298), V = Math.pow(2*box/1000, 3)*0.6022*full/(one*(c.bar||1));
  const lf = k => { let s = 0; for(let j=2;j<=k;j++) s += Math.log(j); return s; }, W = []; for(let e=-60;e<=60;e++){ const m = c.n0.map((x, j)=>x + nu[j]*e); if(m.some(x=>x < 0)) continue; W.push([e*(lnK + dn*Math.log(V)) - m.reduce((s, x)=>s + lf(x), 0), m[c.at]]); }
  const M = Math.max(...W.map(w=>w[0])); let z = 0, s = 0; for(const [w, x] of W){ const p = Math.exp(w - M); z += p; s += p*x; } return s/z; }
const NO2 = {r:[['nitrogen dioxide',16]], nu:[-1,2], n0:[8,0], at:0, th:[55.3,175.8], see:'N2O4|0'}, PCL = {r:[['phosphorus pentachloride',8]], nu:[-1,1,1], n0:[8,0,0], at:0, th:[87.9,170.48], see:'PCl5|0'},
  NH3 = {r:[['nitrogen',3],['hydrogen',9],['iron',1]], nu:[-1,-3,2], n0:[3,9,0], at:2, th:[-91.8,-198.1], bar:200, see:'NH3|0'}, SO3 = {r:[['sulfur dioxide',8],['oxygen',4],['platinum',1]], nu:[-2,-1,2], n0:[8,4,0], at:2, th:[-197.78,-188.08], see:'SO3|0'};
const est = {nu:[-1,-1,1,1], th:[-3,1.46], n0:[6,6,0,0], at:2, T:380, see:'C4H8O2|0', tol:1.5, s:600, from:0.5};
const C = [[NO2,298],[NO2,360],[PCL,400],[PCL,500],[PCL,600],[NH3,620],[NH3,900],[SO3,800],[SO3,1000]].map(([c, T])=>Object.assign({id:c.see.split('|')[0]+' at '+T+' K', T, tol:1.5, s:110}, c))
  .concat([Object.assign({id:'ester from acid and alcohol', r:[['ethanol',6],['acetic acid',6],['sulfuric acid',1]]}, est), Object.assign({id:'ester from ester and water', r:[['ethyl ethanoate',6],['water',6],['sulfuric acid',1]]}, est)]);
let bad = 0;
for(const c of C.filter((_, k)=>k%n === i)){
  a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = c.r; a.MIX.K = c.T; a.MIX.stir = true; a.mixReact(); let sum = 0, m = 0;
  for(let s=1;s<=c.s;s++){ for(let k=0;k<60;k++){ clock += 16.7; a.l3Step(1/60); } if(s > c.s*(c.from||0.3)){ const t = a.mixUnitTally().get(c.see); sum += t ? t.c : 0; m++; } }
  const got = sum/m, want = exact(c, a.L3.box), ok = Math.abs(got - want) <= c.tol; if(!ok) bad++;
  console.log((ok ? 'ok    ' : 'WRONG ')+c.id+': '+got.toFixed(1)+' on the bench, '+want.toFixed(1)+' exact');
}
process.exit(bad ? 1 : 0);
