const V='control-solo-2612171249',SHELL=['./','index.html','local.js','guide.html','diag.html','theme.css','sfx.js','msfile.js','xlsold.js','app-icon-192.png','app-icon-512.png','apple-touch-icon.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(/version\.json$/.test(u.pathname))return;if(r.method!=='GET'||/\.(mp3|mp4|m4a|mov)$/i.test(u.pathname)||r.headers.has('range'))return;
 const ok=u.origin===location.origin||/gstatic\.com|commons\.wikimedia\.org|upload\.wikimedia\.org|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.host);if(!ok)return;
 const net=u.origin===location.origin&&(r.mode==='navigate'||/\.(html|js)$/.test(u.pathname));
 if(net){e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))))}
 else e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{if(y&&(y.ok||y.type==='opaque')){const c=y.clone();caches.open(V).then(h=>h.put(r,c))}return y})))});
