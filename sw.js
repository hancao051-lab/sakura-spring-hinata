const cacheName='sakura-spring-hinata-live'
const files=["index.html","cover.webp?v=10e4f2a8844f3c97","kimono1.webp?v=2efa02098e7e36f2","kimono2.webp?v=afefedc59ac8e209","kimono3.webp?v=8390e90639fa1dce","kimono4.webp?v=f3a42b732b05633e","kimono5.webp?v=b896fceaf9fecd8a","kimono6.webp?v=0119b8bd60e5fbeb","kimono7.webp?v=f35dbed8782b47a7","kimono8.webp?v=7279c1179208a9b3","cg0.webp?v=c159c2716cfeb271","look1.webp?v=50609b5e7e588221","look2.webp?v=3cde8b7c842dea72","look3.webp?v=462f4deceda053c9","look4.webp?v=6ca4b0e6fe0a0011","look5.webp?v=95027da7c847faf8","look6.webp?v=fa5cd59515c99ebf","place0.webp?v=3c126bf47f24560a","place1.webp?v=22ffd4d46acca495","place2.webp?v=76da0a2f9f516807","place3.webp?v=31c071fc6acadfb3","place4.webp?v=9dc944f5acd60414","place5.webp?v=39b2157a21de6818","ninja1.webp?v=fc103beea30fcea3","ninja2.webp?v=92aae8ef162e4f69","ninja3.webp?v=7fbc9f5994ab4601","ninja4.webp?v=841b23c40671424c","ninja5.webp?v=ba156c8c50e0bb64","ninja6.webp?v=6f829913fdf6ef15","ninja7.webp?v=7d63eeab0cc3e789","ninja8.webp?v=ea9b7bd65348c92c","dress1.webp?v=82bd1e0e195570ec","dress2.webp?v=a4d96a4be6351a43","dress3.webp?v=c96ac852845ef941","dress4.webp?v=fcf0106aec9f5abf","dress5.webp?v=0467c9d8ba22e0e9","dress6.webp?v=87026ceed8c22c60","dress7.webp?v=d91119077d83e25c","dress8.webp?v=37a267a4a0f18974","cape1.webp?v=b9772803cd37606e","cape2.webp?v=46c1909361c4d23e","cape3.webp?v=79e7710f1ccf98c7","cape4.webp?v=3fbc2d267e92bf1c","cape5.webp?v=7860df0caf9d1ca0","cape6.webp?v=a74865935e47b282","cape7.webp?v=efe715942bb4696c","cape8.webp?v=94220b277ff295e3","yukata1.webp?v=85651ac6be95e69a","yukata2.webp?v=d276806d2de00412","yukata3.webp?v=0b7f6ec7aba84014","yukata4.webp?v=3806488d85d49270","yukata5.webp?v=a3aa6e7df380ace2","yukata6.webp?v=7c165bf7df213d8f","yukata7.webp?v=f377a33f1d7593e5","yukata8.webp?v=1cfc386a94dcd8cb","knit1.webp?v=3f1252c8900903d1","knit2.webp?v=0fb43789d7dd8283","knit3.webp?v=91b006f2331ac8e0","knit4.webp?v=512f37824edadf8e","knit5.webp?v=1056c7e62b70c603","knit6.webp?v=15b006c5f5ded6d6","knit7.webp?v=e8d15197f61191ec","knit8.webp?v=279390c15bc0e35f","wedding1.webp?v=4fccfe551af81715","wedding2.webp?v=155e464d79a49893","wedding3.webp?v=d54f3c9bbcaa3f87","wedding4.webp?v=a3ce012327da88b8","wedding5.webp?v=5f65757a05cfed67","wedding6.webp?v=bfc7f874153b4f88","wedding7.webp?v=acbe2d385e3ec69a","wedding8.webp?v=8501efcc6d95aae8","cg1.webp?v=6fd5d210ae2444c2","cg2.webp?v=cb7fb713dc77e8f4","cg3.webp?v=117bc1dfed67ae29","cg4.webp?v=1768a3da3d07bed7","cg5.webp?v=bdc6b0e1f2d4f594","cg6.webp?v=c8ae7430a5c4a685"]
const scope=self.registration.scope
const previous=name=>name==='sakura-2'||/^sakura-spring-hinata-v\d+$/.test(name)
const images=files.slice(1)
const imagePaths=new Set(images.map(name=>name.split('?')[0]))

// 首页只依赖内嵌脚本。单个图片失败不影响新版接管旧首页。
async function freshPage(){
 const ctrl=new AbortController()
 const timer=setTimeout(()=>ctrl.abort(),9000)
 try{
  const page=await fetch(scope+'index.html?open='+Date.now(),{cache:'no-store',signal:ctrl.signal})
  if(!page.ok||!page.headers.get('content-type')?.includes('text/html'))throw Error('invalid page')
  const html=await page.clone().text()
  if(!html.includes('name="sakura-release"')||!html.includes('</html>'))throw Error('incomplete page')
  try{await (await caches.open(cacheName)).put('index.html',page.clone())}catch{}
  return page
 }finally{clearTimeout(timer)}
}
self.oninstall=e=>e.waitUntil((async()=>{
 await freshPage()
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 const migration=(await caches.keys()).some(previous)
 await self.clients.claim()
 if(migration){
  for(const tab of await self.clients.matchAll({type:'window'})){
   const url=tab.url.split(/[?#]/)[0]
   // 旧版离线首页没有更新监听，接管后主动重开原地址一次。
   if(url===scope||url===scope+'index.html')tab.navigate(tab.url).catch(()=>{})
  }
 }
})())

const pending=new Map()
async function imageResponse(name){
 const cache=await caches.open(cacheName)
 const local=await cache.match(name)
 if(local)return local
 if(!pending.has(name)){
  const job=(async()=>{
   const response=await fetch(scope+name,{cache:'no-store'})
   if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error(name)
   try{await cache.put(name,response.clone())}catch{}
   return response
  })().finally(()=>pending.delete(name))
  pending.set(name,job)
 }
 return (await pending.get(name)).clone()
}
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(scope))return
 const name=e.request.url.slice(scope.length),path=name.split('?')[0]
 if(e.request.mode==='navigate'&&(path===''||path==='index.html')){
  e.respondWith(freshPage().catch(async()=>{
   const cached=await (await caches.open(cacheName)).match('index.html')
   return cached||fetch(e.request)
  }))
 }else if(imagePaths.has(path)){
  e.respondWith(imageResponse(name).catch(async()=>{
   // 首次迁移期间若断网，仍可使用上一版相同文件名的素材。
   const fallback=await caches.match(scope+path)
   return fallback||Response.error()
  }))
 }
}

async function prepare(){
 const cache=await caches.open(cacheName)
 const local=new Set((await cache.keys()).map(r=>r.url))
 let missing=images.filter(name=>!local.has(scope+name))
 for(let attempt=0;missing.length&&attempt<2;attempt++){
  const failed=[]
  for(let i=0;i<missing.length;i+=4){
   await Promise.all(missing.slice(i,i+4).map(name=>imageResponse(name).catch(()=>failed.push(name))))
  }
  missing=failed
 }
 const keys=await cache.keys()
 const saved=new Set(keys.map(r=>r.url))
 const ready=files.filter(name=>saved.has(scope+name)).length
 if(ready===files.length){
  await Promise.all((await caches.keys()).filter(previous).map(name=>caches.delete(name)))
  const wanted=new Set(files.map(name=>scope+name))
  await Promise.all(keys.filter(r=>!wanted.has(r.url)).map(r=>cache.delete(r)))
 }
 return {ready,total:files.length}
}
let preparing
self.onmessage=e=>{
 if(e.data!=='prepare')return
 if(!preparing)preparing=prepare().finally(()=>{preparing=null})
 e.waitUntil(preparing.then(result=>e.source?.postMessage(result)).catch(()=>e.source?.postMessage({failed:true})))
}
