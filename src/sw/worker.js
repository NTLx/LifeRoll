const BUILD=__BUILD__, ASSETS=__ASSETS__, CACHE='liferoll-'+BUILD
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Keep the small app shell in memory until the complete release is verified.
 const verified=[]
 for(const asset of ASSETS){
  const response=await fetch(asset.url,{cache:'reload'})
  if(!response.ok||response.type==='opaque'||response.redirected)throw Error('asset unavailable')
  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
  const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
  if(hex!==asset.hash)throw Error('asset mismatch')
  verified.push([asset.url,response])
 }
 const cache=await caches.open(CACHE)
 try{
  for(const [url,response] of verified)await cache.put(url,response)
 }catch(e){
  await caches.delete(CACHE)
  throw e
 }
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('liferoll-')&&key!==CACHE)await caches.delete(key)
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==self.location.origin||['/healthz.json','/version.json','/sw.js'].includes(url.pathname))return
 if(event.request.mode==='navigate'&&['/','/index.html'].includes(url.pathname)){event.respondWith(caches.open(CACHE).then(c=>c.match('/index.html')).then(r=>r||fetch(event.request)));return}
 if(ASSETS.some(a=>a.url===url.pathname))event.respondWith(caches.open(CACHE).then(c=>c.match(url.pathname)).then(r=>r||fetch(event.request)))
})
