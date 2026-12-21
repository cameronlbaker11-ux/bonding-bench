/* the equation shown is one reaction, as a textbook writes it: leftover acid is excess, not a product, and a side reaction has its own line */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock};
const a = new Function(src+`;return {L3, l3Step, MIX, mixReact, mixRoute, mixRouteNext, labStart, mixStoichHTML};`)(); let bad = 0; a.L3.on = true;
const txt = () => a.mixStoichHTML().replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, ''), wait = max => { for(let s=0;s<max;s++){ for(let k=0;k<60;k++){ clock += 16.7; a.l3Step(1/60); if(k%30 === 0) a.mixStoichHTML(); } if(s > 8 && !/still reacting/.test(txt()) && /Equation/.test(txt())) break; } return txt(); };
const want = (n, t, re) => { if(!re.test(t)){ bad++; console.log('WRONG', n, '|', t.slice(0, 500)); } };
a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = [['copper(II) oxide', 9], ['sulfuric acid', 12], ['water', 60]]; a.MIX.K = 330; a.MIX.stir = true; a.mixReact();
let t = wait(75); want('excess acid', t, /H2SO4\(aq\) \+ CuO\(s\) → CuSO4\(aq\) \+ H2O\(l\)/); want('limiting', t, /CuO \(s\) ran out first/); want('left over', t, /In excess 3 H2SO4/); if(process.argv[2]) console.log(t);
const W = [/4 HNO3\(aq\) \+ Cu\(s\) → 2 NO2\(g\) \+ Cu\(NO3\)2\(aq\) \+ 2 H2O\(l\)/, /EquationCu²⁺ \+ 2 OH⁻ → Cu\(OH\)₂ \(s\)/, /Cu\(OH\)₂\(s\) → CuO\(s\) \+ H2O\(l\)/, /H2SO4\(aq\) \+ CuO\(s\) → CuSO4\(aq\) \+ H2O\(l\)/, /EquationCu²⁺ \+ Zn → (Cu \+ Zn²⁺|Zn²⁺ \+ Cu)/, /Zn\(s\) \+ H2SO4\(aq\) → ZnSO4\(aq\) \+ H2\(g\)/];
a.labStart('mix'); a.mixRoute(2); W.forEach((re, i)=>{ want('copper cycle step '+(i + 1), wait(58).replace(/\*/g, ''), re); a.mixRouteNext(); });
console.log(bad ? bad+' wrong' : 'equations ok'); process.exit(bad ? 1 : 0);
