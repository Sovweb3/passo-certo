// Passo Certo Cartões oficial: guarda a tela para abrir sem internet e busca a versão nova quando tem rede.
const CACHE='passo-certo-oficial-v38-20261231b';
const ARQUIVOS=['./','./index.html','./privacidade.html','./manifest.webmanifest','./icon.svg','./icon-maskable.svg','./favicon.ico','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png','./icons/favicon-96x96.png','./oficial-celular.png','./oficial-desktop.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('passo-certo-oficial-')||x.startsWith('passo-certo-root-'))&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok&&new URL(e.request.url).origin===self.location.origin){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}
    return r;
  }).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
