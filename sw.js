const C='sofra-v73',A=['./','./index.html','./app-sync.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./logo-icon.png','./logo-wordmark-light.png','./logo-wordmark-dark.png'];
const L=['./html2canvas.min.js','./jspdf.umd.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A).then(()=>c.addAll(L).catch(()=>{}))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp));return r}return caches.match('./index.html').then(c=>c||r)}).catch(()=>caches.match('./index.html')));
  return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res})));
});

/* ===== التنبيهات (Web Push) ===== */
self.addEventListener('push',e=>{
 let d={};
 try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
 if(!d||!d.title&&!d.body)d={title:'سُفرة',body:'افتح البرنامج تشوف اللي فيه.'};
 e.waitUntil((async()=>{
  try{
   await self.registration.showNotification(d.title||'سُفرة',{
    body:d.body||'',
    tag:d.tag||'sofra',
    dir:'rtl',lang:'ar',
    icon:'./icon-192.png',
    badge:'./icon-192.png',
    data:{url:d.url||'./index.html',at:Date.now()}
   });
  }catch(x){}
  try{if(d.badge&&self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge(d.badge)}catch(x){}
 })());
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const url=(e.notification.data&&e.notification.data.url)||'./index.html';
 e.waitUntil((async()=>{
  try{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
   for(const c of cs){if(c.url&&c.url.indexOf(self.location.origin)===0){await c.focus();return}}}catch(x){}
  try{if(self.clients.openWindow)await self.clients.openWindow(url)}catch(x){}
 })());
});
