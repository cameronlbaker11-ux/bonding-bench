/* Bonding Sandbox: lets the installed app open offline.
   Pages are fetched fresh when there is a connection (so updates arrive at once) and
   the last copy is used when there is not. */
const CACHE = 'bonding-sandbox-v1';
const CORE = ['/', '/index.html', '/about.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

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
  const same = url.origin === self.location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(!same && !font) return;
  e.respondWith(
    fetch(req).then(res=>{
      if(res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)); }
      return res;
    }).catch(()=>caches.match(req, {ignoreSearch:true}).then(hit=>hit || (req.mode === 'navigate' ? caches.match('/index.html') : undefined)))
  );
});
