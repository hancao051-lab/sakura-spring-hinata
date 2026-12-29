const cacheName='sakura-spring-hinata-v31'
const files=['index.html','look1.webp','look2.webp','look3.webp','look4.webp','look5.webp','place0.webp','place1.webp','place2.webp','place3.webp','kimono1.webp','kimono2.webp','kimono3.webp','kimono4.webp','kimono5.webp','kimono6.webp','kimono7.webp','kimono8.webp']
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 const stale=(await caches.keys()).filter(key=>key==='sakura-2'||(key.startsWith('sakura-spring-hinata-')&&key!==cacheName))
 await self.clients.claim()
 if(stale.length){
  await Promise.all(stale.map(key=>caches.delete(key)))
  for(const tab of await self.clients.matchAll({type:'window'})){
   // 新导航需要等 activate 完成，不能在这里等待页面加载。
   if(tab.url.startsWith(self.registration.scope))tab.navigate(tab.url).catch(()=>{})
  }
 }
})())
self.onfetch=e=>{
 const path=e.request.url.split('?')[0]
 const name=path===self.registration.scope?'index.html':files.find(f=>path===self.registration.scope+f)
 if(!name||e.request.method!=='GET')return
 e.respondWith(caches.open(cacheName).then(c=>c.match(name)).then(r=>r||fetch(e.request)))
}
