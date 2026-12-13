/* Only explicit, public build assets. No runtime cache of arbitrary requests. */
importScripts('./offline-assets.js');
const CACHE=self.AP_READER_CACHE, prefix='ap-reader-offline-';
const urls=self.AP_READER_ASSETS.map(p=>new URL(p,self.registration.scope).href);
const allowed=new Set(urls);
const index=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);try{for(let i=0;i<urls.length;i+=12){await cache.addAll(urls.slice(i,i+12).map(u=>new Request(u,{cache:'reload',credentials:'same-origin'})))}await self.skipWaiting()}catch(e){await caches.delete(CACHE);throw e}})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==self.location.origin)return;const key=req.mode==='navigate'&&(url.pathname===new URL(self.registration.scope).pathname||url.pathname===new URL(index).pathname)?index:url.href;if(!allowed.has(key))return;event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(key)||fetch(req)})())});
self.addEventListener('message',event=>{if(event.data?.type!=='reader-offline-status'||!event.ports[0])return;event.waitUntil((async()=>{const cache=await caches.open(CACHE);const keys=new Set((await cache.keys()).map(r=>r.url));event.ports[0].postMessage({ready:urls.every(u=>keys.has(u)),version:CACHE})})())});
