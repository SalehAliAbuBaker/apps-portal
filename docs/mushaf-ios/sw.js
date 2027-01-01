const CACHE='mushaf-abi-amr-2.29.10-pwa-v1';
const CORE=["index.html", "manifest.webmanifest", "pwa.js", "pwa-assets.json", "app-icon.webp", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "qiraat-word-links.js", "direct-words.js", "dua-text.js", "duri-data.js", "editions.js", "recitation-engine.js", "recitation-tracks.js", "recitation-catalog.js", "recitation-readers-registry.js", "smart-reflow.js", "weekly-khatma.js", "toolbar-customization.js", "bookmark-index-ui.js", "settings-recitation-ui.js", "marker-cleanup.js", "fonts/NotoNaskhArabic.ttf", "fonts/OFL.txt", "fonts/UthmanicDouri-V20.ttf", "marked-verses.json", "marker-art/meem-badge.png", "marker-art/page-ribbon-blue.svg", "marker-art/page-ribbon-green.svg", "marker-art/page-ribbon-red.svg", "marker-art/page-ribbon.svg", "marker-art/reading-ribbon.svg", "marker-art/word-ornament.svg", "verse-positions.json", "tayseer/001.webp", "tayseer/002.webp"];
const scope=new URL(self.registration.scope);
const inScope=url=>url.origin===scope.origin&&url.pathname.startsWith(scope.pathname);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  for (let i=0;i<CORE.length;i+=4) await cache.addAll(CORE.slice(i,i+4));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mushaf-abi-amr-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);if(req.method!=='GET'||!inScope(url)||req.headers.has('range'))return;
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 const key=req.mode==='navigate'?new URL('index.html',scope).href:req;
 const cached=await cache.match(key);
 if(req.mode==='navigate'){try {const response=await fetch(req);if(response.ok)await cache.put(key,response.clone());return response;}catch(e){return cached||Response.error();}}
 if(cached)return cached;
 const response=await fetch(req);if(response.ok&&response.type!=='opaque')await cache.put(req,response.clone());return response;
 })());
});
