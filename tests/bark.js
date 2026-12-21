/* nitrous oxide and carbon disulfide: nothing until a spark, then a flash that leaves only S8, CO2 and N2, with the right equation and heat */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock};
const a = new Function(src+`;return {L3, l3Step, MIX, mixReact, mixSpark, labStart, mixUnitTally, mixStoichHTML};`)(); let bad = 0;
const tally = () => [...a.mixUnitTally().values()].map(x=>x.L.f+':'+x.c).sort().join(' '), run = s => { for(let k=0;k<60*s;k++){ clock += 16.7; a.l3Step(1/60); if(k%30 === 0) a.mixStoichHTML(); } };
for(let n=0;n<4;n++){ a.L3.on = true; a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = [['nitrous oxide', 8], ['carbon disulfide', 4]]; a.MIX.K = 298; a.MIX.stir = n === 3; a.mixReact();
  run(4); const t0 = tally(); a.mixSpark(); run(22); const t1 = tally(), eq = (a.mixStoichHTML().match(/<p class="st-eq.*?<\/p>/)||[''])[0].replace(/<[^>]+>/g, '');
  if(t0 !== 'CS2:4 N2O:8'){ bad++; console.log('went off by itself', t0); }
  if(t1 !== 'CO2:4 N2:8 S8:1' || !/8 N2O \+ 4 CS2 → S8 \+ 8 N2 \+ 4 CO2 gives out 2,69\d kJ/.test(eq)){ bad++; console.log(t1, '|', eq); } }
console.log(bad ? bad+' wrong' : 'bark ok'); process.exit(bad ? 1 : 0);
