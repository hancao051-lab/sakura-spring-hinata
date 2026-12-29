const cacheName='sakura-spring-hinata-v41'
const files=["index.html","cover.webp","kimono1.webp","kimono2.webp","kimono3.webp","kimono4.webp","kimono5.webp","kimono6.webp","kimono7.webp","kimono8.webp","cg0.webp","look1.webp","look2.webp","look3.webp","look4.webp","look5.webp","look6.webp","place0.webp","place1.webp","place2.webp","place3.webp","place4.webp","place5.webp","ninja1.webp","ninja2.webp","ninja3.webp","ninja4.webp","ninja5.webp","ninja6.webp","ninja7.webp","ninja8.webp","dress1.webp","dress2.webp","dress3.webp","dress4.webp","dress5.webp","dress6.webp","dress7.webp","dress8.webp","cape1.webp","cape2.webp","cape3.webp","cape4.webp","cape5.webp","cape6.webp","cape7.webp","cape8.webp","yukata1.webp","yukata2.webp","yukata3.webp","yukata4.webp","yukata5.webp","yukata6.webp","yukata7.webp","yukata8.webp","knit1.webp","knit2.webp","knit3.webp","knit4.webp","knit5.webp","knit6.webp","knit7.webp","knit8.webp","wedding1.webp","wedding2.webp","wedding3.webp","wedding4.webp","wedding5.webp","wedding6.webp","wedding7.webp","wedding8.webp","cg1.webp","cg2.webp","cg3.webp","cg4.webp","cg5.webp","cg6.webp"]
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 for(let i=0;i<files.length;i+=6){
  await cache.addAll(files.slice(i,i+6).map(f=>new Request(f,{cache:'reload'})))
 }
 await self.skipWaiting()
})())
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
