// JS Motors offline cache. আপডেট দিলে নিচের VERSION নম্বর বাড়ান।
const VERSION='jsm-v4-52',CDN_CACHE='jsm-cdn';
const FILES=['./','./index.html','./stock.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./logo.png','./pdfjs-lib.js','./pdfjs-worker.js'];
const CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net','tessdata.projectnaptha.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!==CDN_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin===location.origin&&(r.cache==='no-store'||u.pathname.endsWith('/sw.js')))return; // আপডেট খোঁজার সময় জমানো কপি নয়, আসল সাইট
  if(u.origin!==location.origin){ // PDF/OCR লাইব্রেরি একবার নামলে অফলাইনেও চলবে; Google API/লগইন ক্যাশ হয় না
    if(CDN.includes(u.hostname))e.respondWith(caches.open(CDN_CACHE).then(c=>c.match(r).then(h=>h||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}))));
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>hit||caches.match('./index.html'));
    return hit||net;
  }));
});
