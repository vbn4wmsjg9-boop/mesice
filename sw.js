// Měsíček – offline: po první návštěvě funguje i bez internetu (kromě rozpoznávání řeči v Chrome)
const CACHE='mesicek-v7';
const FILES=['./', 'index.html', 'stories.js', 'sounds.js', 'scenes.js', 'wizard.js', 'tv.js', 'peerjs.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'sounds/bu.mp3', 'sounds/sekera.mp3', 'sounds/bzz.mp3', 'sounds/chro.mp3', 'sounds/cvrcek.mp3', 'sounds/dest.mp3', 'sounds/dvere.mp3', 'sounds/haf.mp3', 'sounds/hrom.mp3', 'sounds/kdak.mp3', 'sounds/klepani.mp3', 'sounds/kohout.mp3', 'sounds/kroky.mp3', 'sounds/loop_cvrcci.mp3', 'sounds/loop_dest.mp3', 'sounds/loop_ohen.mp3', 'sounds/loop_potok.mp3', 'sounds/loop_ptaci.mp3', 'sounds/loop_vanice.mp3', 'sounds/loop_vitr.mp3', 'sounds/meee.mp3', 'sounds/mnau.mp3', 'sounds/ohen.mp3', 'sounds/ptak.mp3', 'sounds/sova.mp3', 'sounds/vitr.mp3', 'sounds/voda.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // vlastní soubory: nejdřív síť (ať se projeví nové verze), bez sítě z mezipaměti; písma z Googlu: z mezipaměti
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
