const cacheName='sakura-spring-hinata-3'
const files=['index.html','look1.webp','look2.webp']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 const upgrading=await caches.has('sakura-2')
 await self.clients.claim()
 if(upgrading){
  await caches.delete('sakura-2')
  for(const tab of await self.clients.matchAll({type:'window'})){
   if(tab.url.startsWith(self.registration.scope))await tab.navigate(tab.url)
  }
 }
})())
self.onfetch=e=>{
 const path=e.request.url.split('?')[0]
 const name=path===self.registration.scope?'index.html':files.find(f=>path===self.registration.scope+f)
 if(!name||e.request.method!=='GET')return
 e.respondWith(caches.open(cacheName).then(c=>c.match(name)).then(r=>r||fetch(e.request)))
}
