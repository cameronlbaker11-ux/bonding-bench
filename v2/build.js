/* v2 is the main page with another way in on top. This makes v2/index.html from ../index.html, v2.css, pics.js (the pictures) and v2.js.
   Run: node v2/build.js (after any change to index.html) */
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), rd = f => fs.readFileSync(at(f), 'utf8');
let s = rd('../index.html'); s = s.replace(/\n<!--LAYOUT-->[\s\S]*?<!--\/LAYOUT-->/, '').replace(/\/\*LAYOUT\*\/\n[\s\S]*?\/\*\/LAYOUT\*\/\n/g, '');   /* v2 keeps the layout from before v377 */
const one = (a, b) => { if(s.split(a).length !== 2) throw new Error('not found once: '+a); s = s.split(a).join(b); };
one('<link rel="manifest" href="manifest.webmanifest">', '<meta name="robots" content="noindex"><script>window.__v2hash=location.hash</script>');
const t = /<title>[^<]*<\/title>/; if(!t.test(s)) throw new Error('no title'); s = s.replace(t, '<title>Bonding Sandbox v2</title>');
s = s.split('href="about.html').join('href="/about.html').split("location.href = 'about.html'").join("location.href = '/about.html'");
one('href="apple-touch-icon.png"', 'href="/apple-touch-icon.png"'); one('href="favicon-32.png"', 'href="/favicon-32.png"');
one('Continue any time from the Course button.', 'Continue any time from Learn.');
const c = s.indexOf('</style>'); s = s.slice(0, c)+rd('v2.css')+s.slice(c);
const e = s.lastIndexOf('</script>')+9; s = s.slice(0, e)+'\n<script>\n'+rd('pics.js')+rd('v2.js')+'</script>'+s.slice(e);
fs.writeFileSync(at('index.html'), s); console.log('v2 built', s.length);
