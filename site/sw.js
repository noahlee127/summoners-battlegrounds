// Keeps the game's art and music on the phone, and lets the solo modes open without a connection.
const C="sb-4";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;const own=u.origin===location.origin,cdn=/(^|\.)gstatic\.com$/.test(u.hostname)||u.hostname==="fonts.googleapis.com";if(!own&&!cdn)return;if(r.headers.has("range"))return;
const keep=async x=>{if(x&&(x.ok||x.type==="opaque")){const c=await caches.open(C);await c.put(r,x.clone())}return x};
if(own&&!/^\/(img|music|icons|font)\//.test(u.pathname))e.respondWith(fetch(r,{cache:"no-cache"}).then(keep).catch(async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==="navigate"&&await caches.match("/"))||Response.error()));
else e.respondWith(caches.match(r).then(h=>{const n=fetch(r).then(keep);if(h){if(own)e.waitUntil(n.catch(()=>{}));return h}return n}))});
