/* Bonding Sandbox: lets the installed app open offline.
   Pages are fetched fresh when there is a connection (so updates arrive at once) and
   the last copy is used when there is not. */
const CACHE = 'bonding-sandbox-v3';
const CORE = ['/', '/index.html', '/about.html', '/teachers.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k !== CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(/\.mp4$/.test(url.pathname)) return;   /* films arrive in pieces, which the cache cannot hold */
  const same = url.origin === self.location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(!same && !font) return;
  const saved = () => caches.match(req, {ignoreSearch:true}).then(hit=>hit || (req.mode === 'navigate' ? caches.match('/index.html') : undefined));
  const fresh = fetch(req).then(res=>{
    if(res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c=>c.put(req, copy)).catch(()=>{})); }
    return res;
  });
  /* on a very slow connection a page opens from the last copy after six seconds; the new one is kept for next time */
  const slow = new Promise(done=>{ if(req.mode === 'navigate') setTimeout(()=>saved().then(hit=>{ if(hit) done(hit); }), 6000); });
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(Promise.race([fresh, slow]).catch(()=>saved().then(hit=>hit || Response.error())));
});
