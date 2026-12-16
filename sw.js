const C='sofra-v235';
const A=['./','./app-sync.js','./updater.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./logo-icon.png','./logo-wordmark-light.png','./logo-wordmark-dark.png'];
const L=['./html2canvas.min.js','./jspdf.umd.min.js'];
const HOME=new URL('./',self.location).href;

/* بنخزّن بس الردود اللي رجعت 200 من غير تحويل. رد فيه تحويل مينفعش يتقدّم لصفحة تنقّل، وسفاري بيرفضه. */
function storable(r){return !!r&&r.ok&&!r.redirected}
function offline(){return new Response('<!doctype html><meta charset="utf-8"><title>سُفرة</title><meta name="viewport" content="width=device-width,initial-scale=1"><p style="font:16px system-ui;padding:2rem;text-align:center;direction:rtl">محتاج نت عشان تفتح سُفرة أول مرة.</p>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}})}
async function fill(cache,list){
 for(const p of list){
  try{
   const req=new Request(new URL(p,self.location).href,{cache:'reload',redirect:'follow'});
   const res=await fetch(req);
   if(storable(res)){await cache.put(req,res);continue}
   if(res.ok&&res.redirected){
    try{const res2=await fetch(res.url,{cache:'reload',redirect:'follow'});if(storable(res2))await cache.put(req,res2)}catch(x){}
   }
  }catch(x){}
 }
}
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(C).then(async c=>{await fill(c,A);await fill(c,L)}).catch(()=>{}));
 self.skipWaiting();
});
self.addEventListener('message',e=>{if(e&&e.data&&e.data.t=='SKIP_WAITING'){try{self.skipWaiting()}catch(x){}}});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith((async()=>{
   let net=null;
   try{net=await fetch(e.request,{redirect:'follow'})}catch(x){net=null}
   if(storable(net)){
    const cp=net.clone();
    caches.open(C).then(c=>c.put(HOME,cp)).catch(()=>{});
    return net;
   }
   if(net&&net.ok&&net.redirected){
    /* الشبكة رجّعت تحويل اتّبعناه: بنبني رد نضيف من نفس المحتوى عشان التنقّل يعدّي */
    try{const body=await net.blob();return new Response(body,{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}})}catch(x){}
   }
   const cached=await caches.match(HOME);
   if(cached&&!cached.redirected)return cached;
   return offline();
  })());
  return;
 }
 if(/\.js$/.test(u.pathname)){
  /* السكربتات شبكة الأول: مينفعش نسخة قديمة تفضل شغالة بعد نشر جديد */
  e.respondWith((async()=>{
   try{const res=await fetch(new Request(u.href,{cache:'reload',credentials:'same-origin'}));if(storable(res)){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}return res}
   catch(x){const c=await caches.match(e.request);if(c)return c;return offline()}
  })());
  return;
 }
 e.respondWith((async()=>{
  const cached=await caches.match(e.request);
  if(cached)return cached;
  try{
   const res=await fetch(e.request);
   if(storable(res)){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}
   return res;
  }catch(x){return offline()}
 })());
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
    data:{url:d.url||'./',at:Date.now()}
   });
  }catch(x){}
  try{if(d.badge&&self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge(d.badge)}catch(x){}
 })());
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const url=(e.notification.data&&e.notification.data.url)||'./';
 e.waitUntil((async()=>{
  try{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
   for(const c of cs){if(c.url&&c.url.indexOf(self.location.origin)===0){await c.focus();try{c.postMessage({type:'open',url:url})}catch(x){};return}}}catch(x){}
  try{if(self.clients.openWindow)await self.clients.openWindow(url)}catch(x){}
 })());
});
