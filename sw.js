/* Offline und bei schwachem Netz öffnen: kommt nach 2 Sekunden nichts, gilt der gespeicherte Stand. Neues lädt im Hintergrund nach. */
const C='vorrat-6';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','fire.js?v=6','zxing.js','config.js','font.woff2'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.url.includes('sw.js'))return;
  const key=r.mode==='navigate'?'./':r;
  /* immer beim Server nachfragen, damit alte und neue Dateien sich nicht mischen */
  const net=fetch(r,{cache:'no-cache'}).then(async x=>{if(x.ok){const c=await caches.open(C);await c.put(key,x.clone());}return x;});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key);if(!old)return net;
    if(r.mode!=='navigate')return old; /* fire.js trägt eine Versionsnummer, der Rest ändert sich kaum */
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),2000))]);
  })());
});
