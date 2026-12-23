/* Every reference reaction (tests/ref/), run on the bench and judged the way a chemist would. A reaction passes when
     1 the right things are made and what should run out does,  2 nothing odd is left,  3 it stays that way,
     4 every atom and all the charge is still there,  5 the equation shown balances and names only what belongs to it,
     6 in water, no acid is left beside a base much stronger than it.
   What should happen is worked out in tests/ref from published data and textbook rules, never from the simulator's own tables.
     node tests/reactions.js [--pick=text] [--set=all|core|big] [--part=0/4] [--jobs=10] [--tries=1] [--eng] [--out=file] [--list]
   --eng runs the Mac app's C++ engine instead of the website's code. */
const path = require('path'), cp = require('child_process'), fs = require('fs');
const arg = Object.fromEntries(process.argv.slice(2).filter(x=>x.startsWith('--')).map(x=>{ const [k, ...v] = x.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const SITE = process.env.SITE || path.join(__dirname, '..'), ENG = path.join(process.env.HOME||'', 'bonding-sandbox-super', 'engine');

/* ---------- the list */
/* two cases with the same reagents in the same conditions are one reaction, whatever they are called and however much of each there is */
const MOL = require('./ref/mol.js'), SAME = {ethanol:'CCO', methanol:'CO', methane:'C', ethane:'CC', propane:'CCC', butane:'CCCC', hexane:'CCCCCC', octane:'CCCCCCCC', cyclohexane:'C1CCCCC1', benzene:'c1ccccc1', toluene:'Cc1ccccc1', ethene:'C=C', propene:'CC=C', 'but-2-ene':'CC=CC', cyclohexene:'C1CCCC=C1', styrene:'C=Cc1ccccc1', ethyne:'C#C', 'propan-1-ol':'CCCO', 'propan-2-ol':'CC(O)C', '2-methylpropan-2-ol':'CC(C)(C)O', 'acetic acid':'CC(=O)O', 'formic acid':'OC=O', 'benzoic acid':'OC(=O)c1ccccc1', 'oxalic acid':'OC(=O)C(=O)O', 'salicylic acid':'OC(=O)c1ccccc1O', ethanal:'CC=O', propanone:'CC(=O)C', acetone:'CC(=O)C', 'ethyl ethanoate':'CC(=O)OCC', 'methyl ethanoate':'CC(=O)OC', 'methyl benzoate':'O=C(OC)c1ccccc1', 'ethanoyl chloride':'CC(=O)Cl', 'acetic anhydride':'CC(=O)OC(=O)C', ethanamide:'CC(=O)N', acetonitrile:'CC#N', ethylamine:'CCN', methylamine:'CN', aniline:'Nc1ccccc1', pyridine:'c1ccncc1', phenol:'Oc1ccccc1', iodomethane:'CI', bromomethane:'CBr', bromoethane:'CCBr', '1-iodopropane':'CCCI', '1-bromobutane':'CCCCBr', '2-bromopropane':'CC(Br)C', '2-bromo-2-methylpropane':'CC(C)(C)Br', bromobenzene:'Brc1ccccc1', chlorobenzene:'Clc1ccccc1', chloroethene:'C=CCl', fluoroethane:'CCF', 'diethyl ether':'CCOCC', 'ethylene oxide':'C1CO1', glycine:'NCC(=O)O', 'citric acid':'OC(=O)CC(O)(CC(=O)O)C(=O)O', 'hydrogen chloride':'hydrochloric acid', 'hydrogen bromide':'hydrobromic acid', 'hydrogen iodide':'hydroiodic acid', 'hydrogen fluoride':'hydrofluoric acid', 'sodium bicarbonate':'sodium hydrogen carbonate', phosphorus:'white phosphorus', 'manganese(iv) oxide':'manganese dioxide'};
const nameOf = n => { const t = SAME[String(n).toLowerCase()] || String(n); if(!/^[A-Za-z0-9=#()\[\]+\-.@\/\\]+$/.test(t) || /^[a-z]{4,}$/.test(t)) return t.toLowerCase(); let g = null; try{ g = MOL.parse(t); }catch(e){} return g && g.length ? MOL.parts(g).map(x=>MOL.key(x)+'~'+MOL.skeleton(x)).sort().join('.') : t.toLowerCase(); };
const keyOf = c => c.r.map(x=>nameOf(x[0])).sort().join(' + ')+' @'+(c.wet ? 'water' : 'dry')+(c.spark ? ' spark' : '')+(c.K > 372 ? ' hot' : '')+(c.g === 'amounts' ? ' '+c.r.map(x=>x[1]).join(':') : '')+(c.tag && !/nothing|dark|no metal|alone|^water/.test(c.tag) ? ' '+c.tag : '');
const list = set => { const L = [], had = new Set(), put = c => { const k = keyOf(c); if(had.has(k)) return; had.add(k); L.push(c); };
  const from = f => (g, id, r, o) => put(Object.assign({g, id, r, K:310, wet:45, src:f}, o));
  if(set !== 'big'){ require('./ref/cases.js').forEach(c=>put(Object.assign({src:'cases'}, c))); if(set !== 'core') require('./ref/wide.js')(from('wide')); }
  if(set !== 'core' && fs.existsSync(path.join(__dirname, 'ref', 'big.js'))) require('./ref/big.js')(from('big')); const also = require('./ref/also.js'); L.forEach(c=>{ const x = also(c); if(x.length) c.ok = (c.ok||[]).concat(x); }); return L; };
module.exports = {list, keyOf};
if(require.main !== module) return;

if(arg.worker){ worker(); } else master();

function master(){
  let L = list(arg.set || 'all').map((c, i)=>Object.assign(c, {i})); if(arg.pick) L = L.filter(c=>(c.g+': '+c.id).includes(arg.pick)); if(arg.group) L = L.filter(c=>c.g === arg.group); if(arg.re) L = L.filter(c=>new RegExp(arg.re).test(c.g+': '+c.id));
  if(arg.from){ const bad = new Set(fs.readFileSync(arg.from, 'utf8').trim().split('\n').map(x=>JSON.parse(x)).filter(x=>x.why.length).map(x=>x.g+': '+x.id)); L = L.filter(c=>bad.has(c.g+': '+c.id)); }
  if(arg.part){ const [p, n] = arg.part.split('/').map(Number); L = L.filter((_, k)=>k%n === p); } if(arg.every) L = L.filter((_, k)=>k%(+arg.every) === 0);
  if(arg.list){ const G = {}; L.forEach(c=>G[c.g] = (G[c.g]||0) + 1); Object.entries(G).forEach(([g, n])=>console.log(String(n).padStart(6), g)); console.log(L.length+' reactions, '+L.filter(c=>c.none).length+' of them where nothing should happen'); return; }
  const tries = +arg.tries || 1, Q = []; for(let t=0;t<tries;t++) for(const c of L) Q.push(c.i); const all = Q.length, N = Math.min(+arg.jobs || 10, Q.length), out = arg.out ? fs.openSync(arg.out, 'w') : null, R = [], t0 = Date.now(); let live = 0, cpu = 0, said = 0;
  const byI = new Map(L.map(c=>[c.i, c])), got = m => { const c = byI.get(m.i), r = {g:c.g, id:c.id, s:m.s, ms:m.ms, why:m.why, now:m.now, eq:m.eq, end:m.end}; R.push(r); cpu += m.ms; if(out) fs.writeSync(out, JSON.stringify(r)+'\n'); if(R.length - said >= 1000){ said = R.length; console.log('... '+R.length+' of '+all+', '+R.filter(x=>x.why.length).length+' wrong, '+((Date.now() - t0)/1000|0)+' s'); } };
  const start = () => { const w = cp.fork(__filename, ['--worker', ...process.argv.slice(2).filter(x=>/^--(eng|set|noeq|hold|end)/.test(x))], {stdio:['ignore', 'ignore', 'inherit', 'ipc']}); live++; let job = [], dog = null;
    const pat = () => { clearTimeout(dog); dog = setTimeout(()=>{ w.kill('SIGKILL'); }, +arg.limit*1000 || 240000); }, next = () => { if(!Q.length){ clearTimeout(dog); w.disconnect(); return; } job = Q.splice(0, Math.min(6, Math.max(1, Math.floor(Q.length/N/3)))); w.send(job); pat(); };
    w.on('message', m=>{ if(m.ready) return next(); got(m); job.shift(); if(!job.length) next(); else pat(); });
    w.on('exit', ()=>{ clearTimeout(dog); live--; if(job.length){ got({i:job.shift(), s:0, ms:0, why:['stopped: the page crashed or hung'], now:''}); Q.unshift(...job); } if(Q.length && live < N) start(); else if(!live) end(); }); };
  for(let k=0;k<N;k++) start();
  const end = () => { if(out) fs.closeSync(out); const T = new Map(); R.forEach(r=>{ const k = r.g+': '+r.id, t = T.get(k) || {g:r.g, k, n:0, bad:0, last:null}; t.n++; if(r.why.length){ t.bad++; t.last = r; } T.set(k, t); }); const A = [...T.values()], G = {}; A.forEach(t=>{ const g = G[t.g] = G[t.g] || [0, 0]; g[0]++; if(t.bad) g[1]++; });
    if(!arg.quiet) A.filter(t=>t.bad).sort((p, q)=>p.g < q.g ? -1 : 1).slice(0, +arg.show || 60).forEach(t=>console.log('WRONG '+(tries > 1 ? t.bad+' of '+t.n+'  ' : '')+t.k+' ['+t.last.s+' s] | '+t.last.why.join('; ')+' | '+t.last.now));
    console.log(Object.entries(G).filter(x=>x[1][1]).map(([g, [n, b]])=>g+' '+b+'/'+n).join(' · ')); const bad = A.filter(t=>t.bad).length;
    console.log(A.length+' reactions: '+(A.length - bad)+' right, '+bad+' wrong ('+(100*(A.length - bad)/A.length).toFixed(2)+'%), '+((Date.now() - t0)/1000|0)+' s, '+(cpu/1000|0)+' s of work'); process.exit(bad ? 1 : 0); };
}

/* ---------- one worker: the page, without a window */
function worker(){
  process.chdir(SITE); const src = require(path.join(SITE, 'tests', 'harness.js')); let clock = 0; global.performance = {now:()=>clock}; global.fetch = () => new Promise(()=>{}); const errs = []; console.error = (...x) => errs.push(x.map(e=>e && e.stack || e).join(' ').slice(0, 200)); console.log = console.warn = () => {};
  const eng = !!arg.eng, E = eng ? require(path.join(ENG, 'engine.node')) : null;
  const a = new Function(src+';'+(eng ? fs.readFileSync(path.join(ENG, '..', 'Sources', 'native.js'), 'utf8') : '')+`;return {EL, L3, l3Step, l3Find, l3Other, l3Bonds, l3Ppt, l3Ignite, MIX, mixReact, labStart, mixUnitTally, mixStoichHTML, BSN:typeof BSN === 'undefined' ? null : BSN};`)();
  const {L3, EL} = a; L3.on = true; if(eng) a.BSN.send = async v => E.talk(ENG, v); const tick = () => new Promise(r=>setImmediate(r)), L = list(arg.set || 'all'), J = require('./ref/judge.js')(a);
  const second = async () => { if(!eng){ for(let k=0;k<60;k++){ clock += 1000/60; a.l3Step(1/60); } return; } const t0 = L3.simT||0; for(let k=0;k<40 && (L3.simT||0) - t0 < 0.99;k++){ clock += 8000/60; a.BSN.inFrame = true; a.l3Step(8/60); a.BSN.inFrame = false; await tick(); } };
  const one = async c => { const t0 = process.hrtime.bigint(), r = await J.judge(c, {second, errs, noeq:!!arg.noeq, end:!!arg.end, hold:+arg.hold || 5, set:(row)=>{ a.labStart('mix'); a.MIX.mode = 'one'; a.MIX.xs = 1; a.MIX.rows = row; a.MIX.K = c.K; a.MIX.stir = true; L3.round = false; }}); r.ms = Number(process.hrtime.bigint() - t0)/1e6; return r; };
  process.on('message', async job => { for(const i of job){ let r; try{ r = await one(L[i]); }catch(e){ r = {s:0, ms:0, why:['stopped: '+(e.stack||e).split('\n').slice(0, 2).join(' ').slice(0, 220)], now:''}; } process.send(Object.assign({i}, r)); } }); process.on('disconnect', ()=>process.exit(0)); process.send({ready:1});
}
