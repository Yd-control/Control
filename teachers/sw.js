/* The Teachers — عامل خدمة مستقل */
const C='tt-2612171844';
const SHELL=['./','index.html','studio.html','tt.css','en.js','zone-tt.js','zone-tt.css','theme.css','i18n.js','sfx.js','msfile.js','xlsold.js','care.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png','splash.jpg','saver.js','screensaver.jpg','fonts/rakkas.woff','fonts/lalezar.woff','fonts/wetpaint.woff','fonts/tajawal-400.woff','fonts/tajawal-700.woff','fonts/tajawal-800.woff'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith('tt-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;if(/version\.json$/.test(u.pathname))return;
 if(/\.(mp3|mp4)$/i.test(u.pathname)||r.headers.has('range'))return;
 const net=/\.(html|js|mjs|css|webmanifest)$/i.test(u.pathname)||u.pathname.endsWith('/');
 if(net){e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('index.html'))));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})))});
