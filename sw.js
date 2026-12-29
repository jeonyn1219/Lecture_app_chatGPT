const prefix='lecture-'+self.registration.scope+'-', version=prefix+'0.4.0'
const assets=['./','./index.html','./manifest.webmanifest','./Jua.ttf','./style.css',...['tools','app','health','photo','db','config','avatar','account'].map(k=>'./js/'+k+'.js'),...['G.webp','K.webp','N.webp','H.webp','192.png','512.png','apple.png','mask.png','class.png','og.png'].map(k=>'./img/'+k)]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await c.addAll(assets.map(x=>new Request(x,{cache:'no-cache'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(new URL(req.url).pathname.startsWith('/api/')||req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const c=await caches.open(version)
 if(req.url.startsWith(self.registration.scope+"ai/")){const hit=await c.match(req);if(hit)return hit}
 try{
 const res=await fetch(req,{cache:'no-cache'})
 if(res.ok)await c.put(req,res.clone()).catch(()=>{})
 return res
 }catch{
 return await c.match(req,{ignoreSearch:true})||Response.error()
 }
 })())
})
