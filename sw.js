const CACHE='mijn-efteling-v19';
const ASSETS=['./','./index.html','./manifest.json'];

self.addEventListener('install',e=>{
 self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
});

self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys()
   .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
   .then(()=>self.clients.claim())
 );
});

// Network-first: zo zie je nieuwe versies direct; alleen offline valt hij terug op de cache.
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET' || url.origin!==self.location.origin){
  e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
  return;
 }
 e.respondWith(
  fetch(e.request).then(res=>{
   const copy=res.clone();
   caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
   return res;
  }).catch(()=>caches.match(e.request))
 );
});
