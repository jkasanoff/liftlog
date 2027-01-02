// Opens from the saved copy, so launch doesn't wait for the network. The page checks version.txt and, when there is a
// new version, saves it here and reloads (see getUpdate in index.html).
const C='liftlog-v3',ROOT=new URL('./',location).pathname;
const shell=u=>u.pathname===ROOT||u.pathname===ROOT+'index.html';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{
  const c=await caches.open(C),r=await fetch('index.html',{cache:'reload'});if(!r.ok)throw 0;const t=await r.clone().text();await c.put('index.html',r);
  const js=[...t.matchAll(/<script src="(writing\/[\w.]+\?v=[\w-]+)"/g)].map(m=>m[1]);
  await c.addAll(js);await Promise.all(['manifest.webmanifest?v=2','icons/stamp-192.png','fonts/fredoka.woff2','fonts/nunito.woff2'].map(f=>c.add(f).catch(()=>{})));
})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'&&shell(u)){e.respondWith(caches.match('index.html').then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('index.html',cp))}return res})));return}
  // script addresses change with each version, and the rest of these never change
  if(/\.(js|woff2|png|webmanifest)$/.test(u.pathname)&&!u.pathname.endsWith('/sw.js')&&r.cache!=='reload')
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'Lift Log',{body:d.body||'Gym, then meds.',icon:'icons/stamp-192.png',badge:'icons/stamp-192.png',tag:'daily'}));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(ws=>{for(const w of ws)if('focus' in w)return w.focus();return clients.openWindow('./')}))});
