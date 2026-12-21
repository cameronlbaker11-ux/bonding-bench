/* the equation shown is one reaction, as a textbook writes it: leftover acid is excess, not a product, and a side reaction has its own line */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock};
const a = new Function(src+`;return {L3, l3Step, MIX, mixReact, mixRoute, mixRouteNext, labStart, mixStoichHTML, mixUnitTally};`)(); let bad = 0; a.L3.on = true;
const txt = () => a.mixStoichHTML().replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, ''), wait = max => { for(let s=0;s<max;s++){ for(let k=0;k<60;k++){ clock += 16.7; a.l3Step(1/60); if(k%30 === 0) a.mixStoichHTML(); } if(s > 8 && !/still reacting/.test(txt()) && /Equation/.test(txt())) break; } return txt(); };
const want = (n, t, re) => { if(!re.test(t)){ bad++; console.log('WRONG', n, '|', t.slice(0, 300), '|', [...new Set([...a.MIX.ustart.keys(), ...a.mixUnitTally().keys()])].map(k=>k+' '+((a.MIX.ustart.get(k)||{}).c||0)+'>'+((a.mixUnitTally().get(k)||{}).c||0)).join(', ')); } };
a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = [['copper(II) oxide', 9], ['sulfuric acid', 12], ['water', 60]]; a.MIX.K = 330; a.MIX.stir = true; a.mixReact();
let t = wait(75); want('excess acid', t, /CuO\(s\) \+ H2SO4\(aq\) → CuSO4\(aq\) \+ H2O\(l\)/); want('limiting', t, /CuO \(s\) ran out first/); want('left over', t, /In excess 3 H2SO4/); if(process.argv[2] === "show") console.log(t);
const W = [/Cu\(s\) \+ 4 HNO3\(aq\) → Cu\(NO3\)2\(aq\) \+ 2 NO2\(g\) \+ 2 H2O\(l\)/, /EquationCu²⁺ \+ 2 OH⁻ → Cu\(OH\)₂ \(s\)/, /Cu\(OH\)[2₂]\(s\) → CuO\(s\) \+ H2O\(l\)/, /CuO\(s\) \+ H2SO4\(aq\) → CuSO4\(aq\) \+ H2O\(l\)/, /EquationCu²⁺ \+ Zn → (Cu \+ Zn²⁺|Zn²⁺ \+ Cu)|CuSO4\(aq\) \+ Zn\(s\) → ZnSO4\(aq\) \+ Cu\(s\)|Zn \+ Cu²⁺ → /, /Zn\(s\) \+ H2SO4\(aq\) → ZnSO4\(aq\) \+ H2\(g\)/];
if(process.argv[2] !== 'mixes'){ a.labStart('mix'); a.mixRoute(2); W.forEach((re, i)=>{ want('copper cycle step '+(i + 1), wait(58).replace(/\*/g, ''), re); a.mixRouteNext(); }); }
/* two or three reactions in one beaker: a line for each */
const two = [
  [[['zinc', 6], ['copper(II) sulfate', 3], ['hydrochloric acid', 6]], /Zn \+ Cu²⁺ → Zn²⁺ \+ Cu/, /Zn \+ 2 H3O⁺ → Zn²⁺ \+ H2 \+ 2 H2O/],
  [[['sodium carbonate', 3], ['sodium hydroxide', 3], ['hydrochloric acid', 12]], /Na2CO3\(aq\) \+ 2 HCl\(aq\) → 2 NaCl\(aq\) \+ CO2\(g\) \+ H2O\(l\)/, /OH⁻ \+ H3O⁺ → 2 H2O/],
  [[['magnesium oxide', 3], ['magnesium', 3], ['hydrochloric acid', 14]], /MgO\(s\) \+ 2 HCl\(aq\) → MgCl2\(aq\) \+ H2O\(l\)/, /Mg \+ 2 H3O⁺ → Mg²⁺ \+ H2 \+ 2 H2O/],
  [[['ammonia', 3], ['sodium hydroxide', 3], ['hydrochloric acid', 8]], /NH3\(aq\) \+ HCl\(aq\) → NH4Cl\(aq\)/, /OH⁻ \+ H3O⁺ → 2 H2O/],
  [[['sulfuric acid', 4], ['sodium hydroxide', 6]], /2 NaOH\(aq\) \+ H2SO4\(aq\) → Na2SO4\(aq\) \+ 2 H2O\(l\)/]];
if(process.argv[2] !== 'cycle') for(const [rows, ...re] of two){ a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = rows.concat([['water', 45]]); a.MIX.K = 310; a.MIX.stir = true; a.mixReact(); const x = wait(75); re.forEach(r=>want(rows.map(q=>q[0]).join(' + '), x, r)); }
console.log(bad ? bad+' wrong' : 'equations ok'); process.exit(bad ? 1 : 0);
