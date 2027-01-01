/* the newest copy when there is a connection, the last one when there is none */
const C='domino-1',F=['./','peerjs.min.js','manifest.webmanifest','icon-180.png','icon-192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)).catch(()=>{}))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const page=e.request.mode==='navigate';
  if(page&&!(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')))return;  // only the home page is app-shell cached; other pages (dashboard, staging) and sign-in go straight to network
  const key=page?'./':e.request;
  if(!page&&u.search)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    const net=fetch(page?new Request(u.pathname+'?t='+Date.now(),{cache:'no-store'}):e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),5000))]);
  })());
});
