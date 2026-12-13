const CACHE='ap-study-2027-public-v49';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./textbook.pdf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ap-study-2027-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
// Reader uses its own narrower worker and cache; never overwrite index with reader HTML.
if(new URL(req.url).pathname.startsWith(new URL('./reader/',self.registration.scope).pathname))return;
if(req.mode==='navigate'){e.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy))}return res}).catch(()=>caches.match('./index.html')));return}
e.respondWith(caches.match(req).then(cache=>cache||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res})))});
