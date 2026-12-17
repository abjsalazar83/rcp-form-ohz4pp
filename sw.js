/* Cooperativa — service worker v22.5.35
   Estáticos (app, ícones, pdf-lib, leaflet, qrcode, modelo RCP): Cache First com pré-cache por versão.
   Navegação: Network First com 3 s de limite; sem rede responde a app guardada.
   Supabase (outra origem, com cabeçalhos apikey/x-coop-part/x-coop-admin): só rede, nunca guardado em cache.
   A fila de sincronização cifrada da app trata do envio quando houver rede. */
const V="rcp-v22-5-35";
const CORE=["./","index.html","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","icon-maskable-192.png","icon-maskable-512.png","icon-180.png"];
const LAZY=["pdf-lib.min.js","qrcode.min.js","leaflet.js","leaflet.css","rcp-modelo.pdf","sc-ocorrencia.png","sc-pdf.png","sc-viatura.png","sc-colega.png","screenshot-1.webp","screenshot-1.png"];
const NAV_TIMEOUT=3000;
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(V);
 await c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})));
 await Promise.all(LAZY.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})));
 const k=await caches.keys();const old=k.filter(x=>x!==V).map(x=>/^rcp-v(\d+)(?:-[\d-]+)?$/.exec(x)).filter(Boolean).map(m=>+m[1]);
 if(!old.length||Math.max(...old)<22)await self.skipWaiting()})())});
self.addEventListener("message",e=>{if(e.data&&e.data.t==="skip")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&/^rcp-/.test(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const OFF='<!doctype html><html lang="pt-PT"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#000000"><title>Sem rede · Cooperativa</title><style>body{margin:0;min-height:100dvh;background:#000;color:#ececec;font:16px/1.5 system-ui,-apple-system,sans-serif;display:grid;place-items:center;padding:24px;text-align:center}.c{max-width:340px;background:#111;border:1px solid #262626;border-radius:16px;padding:24px}h1{margin:0 0 8px;font-size:20px;color:#7aa2f7}p{margin:0 0 18px;color:#a9b1d6;font-size:14px}button{background:#7aa2f7;color:#000;border:0;border-radius:12px;padding:12px 20px;font:600 15px inherit;cursor:pointer;touch-action:manipulation}</style><div class="c"><h1>Sem rede, tudo guardado</h1><p>Os teus rascunhos e ocorrências continuam guardados neste telemóvel. Assim que houver ligação, volta a abrir a app.</p><button type="button" onclick="location.reload()">Tentar novamente</button></div>';
async function netFirst(req){const ac=new AbortController();const t=setTimeout(()=>ac.abort(),NAV_TIMEOUT);
 try{const r=await fetch(req,{signal:ac.signal});clearTimeout(t);if(r&&r.ok&&r.type==="basic"){const c=await caches.open(V);c.put("./",r.clone())}return r}
 catch(_){clearTimeout(t);return (await caches.match("./"))||(await caches.match("index.html"))||new Response(OFF,{headers:{"Content-Type":"text/html; charset=utf-8"}})}}
async function cacheFirst(req){const h=await caches.match(req,{ignoreSearch:true});if(h)return h;
 try{const r=await fetch(req);if(r&&r.ok&&r.type==="basic"){const c=await caches.open(V);c.put(req,r.clone())}return r}catch(_){return Response.error()}}
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;const u=new URL(q.url);
 if(u.origin!==location.origin)return;
 if(q.mode==="navigate"){e.respondWith(netFirst(q));return}
 e.respondWith(cacheFirst(q))});
self.addEventListener("notificationclick",e=>{e.notification.close();const a=(e.notification.data&&e.notification.data.a)||"";
e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l)if("focus"in c){if(a)c.postMessage({a});return c.focus()}return clients.openWindow(a?"./?a="+a:"./")}))});
