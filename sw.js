/* Service worker SK Seri Mendapat: laman boleh dibuka semula tanpa internet.
   Halaman: cuba rangkaian dahulu, guna salinan jika luar talian. Fail lain dari laman ini: salinan dahulu, kemas kini di belakang. */
const V="sksm-20270102e";
const AWAL=["/","/jadual/","/assets/data-2027.js?v=20270102e","/assets/jadual.js?v=20270102e","/assets/jadual.css?v=20270102e","/gambar/logo.png","/gambar/ikon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(AWAL).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/\.(mp4|m4a|mp3)$/i.test(u.pathname))return;
 if(r.mode==="navigate"){
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(k=>k.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("/"))));return}
 e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(k=>k.put(r,c))}return res}).catch(()=>m);return m||f}));
});
