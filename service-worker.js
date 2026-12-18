const CACHE_NAME = "upland-shell-v161";
const CORE=["./","./index.html","./install.html","./app.js","./app-tools.js","./app-tools.css","./app-growth.js","./app-growth.css","./ai.js","./ai.css","./planner-edit.js","./stickers.js","./style.css","./upland.css","./experience.css","./experience.js","./arcade.js","./arcade.css","./messenger.js","./messenger.css","./upland-experience.css","./sessions.css","./sessions.js","./upland-nebula.css","./upland-reframe.css","./desktop-stability.css","./page-layout.css","./quality-polish.css","./desktop-menu-fix.css","./page-isolation.css","./advanced-center.js","./advanced-center.css","./assets/upland-logo-original.svg","./assets/upland-install-icon.svg","./manifest.webmanifest","./version.json"];
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  // Cache each asset independently: one missing optional file must not cancel PWA installation.
  await Promise.all(CORE.map(async url=>{
   try{const response=await fetch(url,{cache:"reload"});if(response.ok)await cache.put(url,response);}
   catch(error){console.warn("UPLAND cache skipped:",url,error);}
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener("push",event=>{
 let payload={};try{payload=event.data?event.data.json():{}}catch(_){payload={body:event.data?.text()||"پیام جدید"}}
 const title=payload.title||"پیام جدید در UPLAND";
 event.waitUntil(self.registration.showNotification(title,{body:payload.body||"یک پیام جدید دریافت کردی.",icon:"./assets/upland-install-icon.svg",badge:"./assets/upland-install-icon.svg",tag:payload.tag||"mmd-message",renotify:true,vibrate:[100,50,100],data:{url:payload.url||"./"}}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();const target=new URL(event.notification.data?.url||"./",self.registration.scope).href;
 event.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{for(const client of list){if("focus"in client)return client.focus().then(()=>client.navigate(target))}return self.clients.openWindow(target)}));
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(request,{cache:"no-store"}).then(response=>{
  if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
  return response;
 }).catch(async()=>{
  const cached=await caches.match(request,{ignoreSearch:true});
  if(cached)return cached;
  if(request.mode==="navigate"||request.destination==="document")return caches.match("./index.html");
  return new Response("Network unavailable and no cached copy exists.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
 }));
});