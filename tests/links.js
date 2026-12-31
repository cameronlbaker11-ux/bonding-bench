/* every direct link on the page for teachers must open something: a lab, a lesson or the class vote */
const fs = require('fs'), path = require('path'), T = fs.readFileSync(path.join(__dirname, '..', 'teachers.html'), 'utf8');
const a = new Function(require('./harness.js')+`;return {tryLink};`)(); let bad = 0;
const L = [...new Set([...T.matchAll(/#try=([^"]+)"/g)].map(m=>decodeURIComponent(m[1])))].concat(['why-does-a-fridge-keep-food-fresh', 'build-a-better-battery', 'flat-or-pyramid']);   /* and the old ones people may have kept */
for(const k of L) if(!a.tryLink(k)){ console.log('opens nothing:', k); bad++; }
console.log(L.length+' links, '+bad+' wrong'); process.exit(bad || L.length < 10 ? 1 : 0);
