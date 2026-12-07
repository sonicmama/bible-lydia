const PREFIX='bible-sm-';
const LEGACY=["somyeong-bible-", "bible-universal-"];
const CACHE=PREFIX+'v3-10';
const ASSETS=['./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).then(()=>c.add('./bible_krv.json').catch(()=>{}))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(k=>k!==CACHE && (k.indexOf(PREFIX)===0 || LEGACY.some(p=>k.indexOf(p)===0))).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  /* 창고(Firestore) 등 외부 주소와 GET 외 요청은 캐시하지 않음 — 항상 최신 데이터 */
  if(e.request.method!=='GET') return;
  if(new URL(e.request.url).origin!==self.location.origin) return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(res=>{
      if(e.request.method==='GET'&&res.ok){
        const copy=res.clone();
        caches.open(CACHE).then(c=>c.put(e.request,copy));
      }
      return res;
    }).catch(()=>caches.match('./index.html')))
  );
});
