/* Colour by molecule: one colour per substance, no two alike, kept as the mix reacts, off in mystery labs */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{};
const a = new Function(src+`;return {L3, l3Step, MIX, mixReact, labStart, mixUnits, mixKey, l3ShowSet, l3MolColors, l3Hue};`)(); a.L3.on = true; let bad = 0; const fail = (...x) => { bad++; console.log('WRONG', ...x); };
for(const rows of [[['sodium bicarbonate', 8], ['citric acid', 2], ['water', 30]], [['copper(II) oxide', 3], ['hydrochloric acid', 6], ['water', 30]], [['silver nitrate', 3], ['sodium chloride', 3], ['water', 30]]]){
  a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = rows; a.MIX.K = 298; a.MIX.stir = true; a.mixReact(); a.l3ShowSet('molcol', true); const was = new Map(); let most = 0;
  for(let k=0;k<60*25;k++){ clock += 16.7; a.l3Step(1/60); if(k%20) continue; clock += 300; a.l3MolColors(); const by = new Map();
    for(const u of a.mixUnits()){ const key = a.mixKey(u), c = a.l3Hue(u[0]); if(!c || u.some(x=>a.l3Hue(x) !== c)){ fail('a molecule in more than one colour', key); break; } if(by.has(key) && by.get(key) !== c) fail('two colours for', key); by.set(key, c); }
    most = Math.max(most, by.size); if(new Set(by.values()).size !== by.size) fail('two substances share a colour', JSON.stringify([...by]));
    if(a.L3.spKey.length !== by.size) fail('the key lists', a.L3.spKey.length, 'of', by.size);
    for(const [k2, c] of by){ if(was.has(k2) && was.get(k2) !== c) fail(k2, 'changed colour'); was.set(k2, c); } }
  if(most < 4) fail('too few substances seen', most); if(bad > 5) break; }
a.L3.mask = {}; if(a.l3Hue(a.L3.atoms[0])) fail('shown in a mystery lab'); a.L3.mask = null; a.l3ShowSet('molcol', false); if(a.l3Hue(a.L3.atoms[0])) fail('still on');
console.log(bad ? bad+' wrong' : 'molcol ok'); process.exit(bad ? 1 : 0);
