/* v3 is the main page, decluttered. This makes v3/index.html from ../index.html, v3.css and v3.js; the chemistry is the main site's own.
   Run: node v3/build.js (after any change to index.html) */
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), rd = f => fs.readFileSync(at(f), 'utf8');
let s = rd('../index.html'); const one = (a, b) => { if(s.split(a).length !== 2) throw new Error('not found once: '+a); s = s.split(a).join(b); };
/* its own memory for what is open or hidden, so trying v3 changes nothing on the main site */
one('<link rel="manifest" href="manifest.webmanifest">', `<meta name="robots" content="noindex"><script>(()=>{ const K = /^bondingbench\\.(meas|l3open|toolsmore|toolshid)$/, P = Storage.prototype; for(const f of ['getItem', 'setItem', 'removeItem']){ const g = P[f]; P[f] = function(k, ...r){ return g.call(this, K.test(k) ? k+'.v3' : k, ...r); }; } })();</script>`);
const t = /<title>[^<]*<\/title>/; if(!t.test(s)) throw new Error('no title'); s = s.replace(t, '<title>Bonding Sandbox v3</title>');
s = s.split('href="about.html').join('href="/about.html').split("location.href = 'about.html'").join("location.href = '/about.html'");
one('href="apple-touch-icon.png"', 'href="/apple-touch-icon.png"'); one('href="favicon-32.png"', 'href="/favicon-32.png"');
const c = s.indexOf('</style>'); s = s.slice(0, c)+rd('v3.css')+s.slice(c);
const e = s.lastIndexOf('</script>')+9; s = s.slice(0, e)+'\n<script>\n'+rd('v3.js')+'</script>'+s.slice(e);
fs.writeFileSync(at('index.html'), s); console.log('v3 built', s.length);
