/* StudentOne resilient service worker. v17: fix script initialization and refresh directory and do not fail installation if an optional asset is unavailable. */
const CACHE="studentone-shell-v17";
const CORE=["./","./index.html","./manifest.webmanifest","./icon.svg","./studentone-upgrade.js","./studentone-gk.js","./studentone-polish.css","./studentone-polish.js","./coaching-centres.json"];
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.all(CORE.map(async path=>{try{const response=await fetch(path,{cache:"reload"});if(response.ok)await cache.put(path,response)}catch(error){}}));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith("studentone-shell-")&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 const url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 if(request.mode==="navigate"){
  event.respondWith((async()=>{
   try{
    const response=await fetch(request,{cache:"no-store"});
    if(response.ok){const cache=await caches.open(CACHE);await cache.put("./index.html",response.clone())}
    return response;
   }catch(error){return (await caches.match("./index.html"))||new Response("StudentOne is temporarily unavailable. Check your internet connection and reload.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}
  })());
  return;
 }
 event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response.ok){const cache=await caches.open(CACHE);cache.put(request,response.clone()).catch(()=>{})}
   return response;
  }catch(error){return (await caches.match(request))||new Response("",{status:504})}
 })());
});
