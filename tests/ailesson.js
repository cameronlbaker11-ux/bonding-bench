/* Lessons written by AI: the server's instructions match the site, and any answer opens safely.  node tests/ailesson.js [--write] */
const fs = require('fs'), path = require('path'), src = require('./harness.js'), f = path.join(__dirname, '../supabase/functions/lesson/spec.ts');
const a = new Function(src+';return {aiSpec, aiRead, expProblems, expForLink, expClean, AI_SHAPE};')();
const want = '// Made by: node tests/ailesson.js --write. Do not edit: change aiSpec() in index.html instead.\nexport const SPEC = '+JSON.stringify(a.aiSpec())+';\n';
if(process.argv.includes('--write')) fs.writeFileSync(f, want);
let bad = 0; const ok = (n, c, x) => { if(!c){ bad++; console.log('WRONG', n, x === undefined ? '' : JSON.stringify(x)); } };
ok('spec.ts is up to date (run with --write)', fs.existsSync(f) && fs.readFileSync(f, 'utf8') === want);
const good = {title:'Neutralisation', intro:'Hi', note:'', steps:[
  {text:'Predict, then watch.', bench:'mix', mix:[{name:'hydrochloric acid', count:5}, {name:'sodium hydroxide', count:5}, {name:'water', count:25}], scene:'', temperature:298, labels:['q', 'zzz'], equipment:['round', 'laser'], in_order:true, hint:'h', explanation:'e',
   tasks:[{kind:'predict', question:'What forms?', options:['Water and salt', 'Chlorine', ''], right:0}, {kind:'product', molecule:'water', count:5}, {kind:'nonsense'}]},
  {text:'Build it.', bench:'clear', tasks:[{kind:'build', molecule:'ammonia', count:2}, {kind:'number', question:'Angle?', answer:107, margin:3, unit:'\u00b0'}, {kind:'label', label:'shape'}, {kind:'lab', lab:'rate:temps'}, {kind:'cool', kelvin:20, seconds:2}]}]};
let r = a.aiRead(good); ok('no problems', !r.notes.length && !a.expProblems(r.x).length, [r.notes, a.expProblems(r.x)]);
ok('mix kept', r.x.steps[0].mix.length === 3, r.x.steps[0].mix); ok('unknown label, gear and task dropped', r.x.steps[0].shows.join() === 'q' && r.x.steps[0].eq.join() === 'round' && r.x.steps[0].reqs.length === 2);
ok('tasks read', r.x.steps[1].reqs.map(q=>q.k).join() === 'build,num,show,lab,temp', r.x.steps[1].reqs);
ok('runs', a.expClean(JSON.parse(JSON.stringify(a.expForLink(r.x)))).s.length === 2);
r = a.aiRead('Sure! Here it is:\n```json\n'+JSON.stringify(good).replace(/\}\]\}$/, '},]}')+'\n```\nEnjoy.'); ok('reads a chatty answer', r.x.steps.length === 2);
r = a.aiRead({steps:[{bench:'mix', mix:[{name:'unobtainium chloride', count:3}], tasks:[{kind:'choice', question:'Q', options:['a', 'b'], right:7}]}, {bench:'scene', scene:'nope'}, null]}); ok('bad parts are named', r.notes.length >= 3 && r.x.steps.length === 3, r.notes);
for(const t of ['', 'no lesson here', '{"steps":[]}', '{"steps":[{"text":"cut', '[1]', '{"a":1}']){ let e = null; try{ a.aiRead(t); }catch(x){ e = x; } ok('refuses '+t, e && /answer|lesson/.test(e.message), e && e.message); }
a.aiRead(a.AI_SHAPE); const len = a.aiSpec().length; ok('spec is whole', !/undefined|NaN/.test(a.aiSpec()), len);
console.log(bad ? bad+' wrong' : 'ai lessons ok (instructions '+len+' characters)'); process.exit(bad ? 1 : 0);
