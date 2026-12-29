const C="nahi-mixer-v2612290414.16",F=["./","manifest.webmanifest","icon-192.png","icon-512.png","../az-djpro.js?v=2612290414.16","../az-djpro15bg.webp?v=1"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("nahi-mixer")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(self.location.origin))return;
e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:r.mode==="navigate"}).then(h=>h||fetch(r))))});
