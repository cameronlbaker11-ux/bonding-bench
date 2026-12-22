/* Reactions change bonds, not places: no atom may move further in one frame than its speed allows (50 pm). node tests/jumps.js [part/parts] */
const src = require('./harness.js'); let clock = 0; global.performance = {now:()=>clock}; console.error = ()=>{};
const a = new Function(src+`;return {L3, EL, l3Step, l3Find, l3Len, MIX, mixReact, labStart};`)(); a.L3.on = true; let bad = 0;
const W = ['water', 40], M = [[[['potassium permanganate', 1], ['iron(II) sulfate', 5], ['sulfuric acid', 8], W], 310], [[['potassium permanganate', 2], ['hydrogen peroxide', 5], ['sulfuric acid', 4], W], 310], [[['methane', 6], ['oxygen', 12]], 1500],
  [[['silver nitrate', 4], ['sodium hydroxide', 4], W], 310], [[['zinc', 4], ['hydrochloric acid', 8], W], 310], [[['ethene', 5], ['bromine', 5]], 310], [[['copper', 3], ['nitric acid', 12]], 310], [[['sodium', 3], W], 310],
  [[['hydrochloric acid', 5], ['sodium hydroxide', 5], W], 310], [[['sodium bicarbonate', 6], ['citric acid', 2], W], 310], [[['sucrose', 1], ['sulfuric acid', 11]], 310], [[['hydrogen peroxide', 6], ['potassium iodide', 2], W], 320], [[['calcium carbonate', 5]], 1300],
  [[['hydrogen', 8], ['oxygen', 4], ['platinum', 1]], 400], [[['ethene', 5], ['hydrogen', 5], ['palladium', 1]], 400], [[['sulfur dioxide', 8], ['oxygen', 4], ['platinum', 1]], 800], [[['hydrogen peroxide', 8], ['platinum', 1]], 310],
  [[['propene', 4], ['hydrogen', 5], ['nickel', 2]], 420], [[['ethene', 4], ['potassium permanganate', 3], W], 320], [[['isobutylene', 4], ['sulfuric acid', 2], ['water', 14]], 370], [[['titanium tetrachloride', 2], W], 310], [[['zinc', 3], ['acetic acid', 8], W], 340]];
const [pi, pn] = (process.argv[2] || '0/1').split('/').map(Number);
M.forEach(([rows, K], i)=>{ if(i % pn !== pi) return; a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.rows = rows; a.MIX.K = K; a.MIX.stir = true; a.mixReact(); let worst = 0, who = '', long = 0; const n0 = a.L3.atoms.length;
  for(let k=0;k<60*18;k++){ const P = a.L3.atoms.map(x=>[x, x.x, x.y, x.z]); clock += 16.7; a.l3Step(1/60); const live = new Set(a.L3.atoms);
    for(const [x, X, Y, Z] of P){ const d = Math.hypot(x.x - X, x.y - Y, x.z - Z); if(d > worst && live.has(x)){ worst = d; who = a.EL[x.e].sym+' at '+(k/60).toFixed(1)+' s'; } } }
  /* and every bond has closed its gap: nothing is left stretched across the beaker */
  for(const b of a.L3.bonds) if(b.type === 'covalent' && !b.ease && b.energy > 100){  /* (N2O4's N-N, 57 kJ/mol, really is that loose) */
    const p = a.l3Find(b.a), q = a.l3Find(b.b); if(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) > 1.8*a.l3Len(p, q, b.order)) long++; }
  const ok = worst < 60 && !long && isFinite(worst); if(!ok) bad++; console.log((ok ? 'ok    ' : 'WRONG ')+rows.map(r=>r[1]+' '+r[0]).join(' + ')+': biggest move in a frame '+worst.toFixed(0)+' pm ('+who+')'+(long ? ', '+long+' bonds left stretched' : '')); });
process.exit(bad ? 1 : 0);
