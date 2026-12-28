// ϣⲡⲏⲣⲉ Me service worker — fast repeat loads + offline shell.
const VERSION='shpeere-v2';
const CORE=['/','/index.html','/manifest.webmanifest','/icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  // Never cache Supabase API/auth — data hamesha fresh.
  if(url.hostname.endsWith('.supabase.co')) return;
  // Navigations: network first (new deploy foran), offline par cached shell.
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSION).then(x=>x.put('/index.html',c));return r}).catch(()=>caches.match('/index.html')));
    return;
  }
  // Hashed assets + fonts: cache first.
  if(url.pathname.startsWith('/assets/')||url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c));return r})));
    return;
  }
  // Baaki sab: stale-while-revalidate.
  e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c));return r}).catch(()=>hit);return hit||net}));
});
