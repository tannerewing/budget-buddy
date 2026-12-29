// keeps the app itself on the phone, so it opens with no signal. The newest version is always tried first.
// Nobody's budget passes through here: only this site's own files do
const APP='budget-app-1',FILES=['./','font.woff2','font-ext.woff2','manifest.webmanifest','icon-192.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'no-cache'})).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('budget-app-')&&x!==APP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  const home=new URL('./',location.href).pathname;if(!u.pathname.startsWith(home))return;
  if(q.mode==='navigate'){if(u.pathname!==home&&u.pathname!==home+'index.html')return;
    e.respondWith((async()=>{const c=await caches.open(APP),old=await c.match('./');
      const net=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected)await c.put('./',r.clone());return r});e.waitUntil(net.catch(()=>{}));
      if(!old)return net;return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})());return}
  e.respondWith(caches.open(APP).then(async c=>{const m=await c.match(q,{ignoreSearch:true});if(m)return m;const r=await fetch(q);if(r.ok&&r.type==='basic')c.put(q,r.clone()).catch(()=>{});return r}))});
