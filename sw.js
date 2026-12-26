const V='pmway-v3',ART='pmway-art-1';
const SHELL=['./','index.html','scene.js','manifest.webmanifest?v=2','icon-192.png?v=2','apple-touch-icon.png?v=2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pmway-')&&k!==V&&k!==ART).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname.includes('open-meteo.com'))return;
  const same=u.origin===location.origin;
  // pictures never change under the same name: keep them on the phone so the 3D scene opens at once
  if(same&&u.pathname.endsWith('.webp')){e.respondWith(caches.open(ART).then(async k=>{const m=await k.match(e.request.url);if(m)return m;const r=await fetch(e.request.url);if(r.status===200)k.put(e.request.url,r.clone());return r}));return}
  e.respondWith((same?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok&&(u.origin===location.origin||u.hostname.includes('gstatic')||u.hostname.includes('googleapis'))){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
});
