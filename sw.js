const cacheName='sakura-2'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.add('./index.html')).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.delete('sakura-1').then(()=>self.clients.claim()))
self.onfetch=e=>{
 if(e.request.mode!=='navigate'||e.request.method!=='GET')return
 e.respondWith(caches.open(cacheName).then(c=>c.match('./index.html')).then(r=>r||fetch(e.request)))
}
