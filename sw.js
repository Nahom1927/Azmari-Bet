/* fast on weak networks: saved copy first, refresh in the background */
const CACHE="azmari-bet-v2.0.0";
const CORE=["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=="transformers-cache"&&!k.startsWith("nahi-mixer")).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const save=(req,res)=>{if(res.ok&&res.status===200){const cp=res.clone();return caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{}).then(()=>res)}return Promise.resolve(res)};
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||r.headers.has("range"))return;
  const mine=u.origin===self.location.origin;
  const lib=u.hostname==="cdn.jsdelivr.net"&&/@\d+\.\d+\.\d+/.test(u.pathname)||u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com";
  if(!mine&&!lib)return;
  if(mine&&(u.pathname.includes("/mixer/")||/\.(apk|json)$/.test(u.pathname)))return;
  if(r.mode==="navigate"){
    /* newest page if it arrives in 2.5 s, otherwise the saved one */
    const net=fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(res=>save(r.url,res));
    e.waitUntil(net.catch(()=>{}));
    const saved=()=>caches.match(r.url,{ignoreSearch:true}).then(h=>h||caches.match("index.html"));
    e.respondWith(new Promise(done=>{
      const t=setTimeout(()=>saved().then(h=>{if(h)done(h)}),2500);
      net.then(res=>{clearTimeout(t);done(res)},()=>{clearTimeout(t);saved().then(h=>done(h||Response.error()))});
    }));
    return;
  }
  const get=()=>(lib?fetch(r.url,{mode:"cors",credentials:"omit"}):fetch(r,{cache:"no-cache"})).then(res=>save(r,res));
  const fixed=lib||u.searchParams.has("v");
  e.respondWith(caches.match(r).then(hit=>{
    if(!hit)return get();
    if(!fixed)e.waitUntil(get().catch(()=>{}));
    return hit;
  }));
});

self.addEventListener("push",e=>{const n=(e.data&&e.data.json().n)||1;
  e.waitUntil(Promise.all([self.registration.showNotification("Azmari",{body:n+" unread messages / bookings",tag:"az-unread",renotify:true,icon:"icons/icon-192.png"}),
    navigator.setAppBadge?navigator.setAppBadge(n).catch(()=>{}):0]))});
self.addEventListener("notificationclick",e=>{e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(l=>l[0]?l[0].focus():clients.openWindow("./")))});
