const C='v2',F=['./','index.html','manifest.json','icon192.png','icon512.png','img/m0.jpg','img/m1.jpg','img/m2.jpg','img/m3.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
