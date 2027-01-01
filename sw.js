/* الخزينة: نسخة أوفلاين على الجهاز */
var CACHE='khazina-offline-v7';
var CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icons/icon-1.png','./icons/icon-2.png','./icons/icon-3.png','./icons/icon-4.png','./icons/icon-5.png','./icons/icon-6.png',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var url=new URL(e.request.url);
  var isPage=e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
  if(isPage){
    e.respondWith(fetch(e.request).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){ c.put('./index.html',copy); });
      return res;
    }).catch(function(){
      return caches.match('./index.html').then(function(r){ return r||caches.match('./'); });
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if(hit) return hit;
    return fetch(e.request).then(function(res){
      if(res&&(res.ok||res.type==='opaque')){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request,copy); });
      }
      return res;
    });
  }));
});

self.addEventListener('push',function(e){
  var d={title:'الخزينة',body:'في تنبيه جديد',tag:'khazina',url:'./index.html'};
  try{ if(e.data) d=Object.assign(d,e.data.json()); }catch(err){ try{ d.body=e.data.text(); }catch(e2){} }
  e.waitUntil(self.registration.showNotification(d.title,{
    body:d.body,tag:d.tag,renotify:true,icon:'./icon-192.png',badge:'./icon-192.png',
    vibrate:[300,150,300,150,300],data:{url:d.url||'./index.html'}
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var target=(e.notification.data&&e.notification.data.url)||'./index.html';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){ if('focus' in list[i]) return list[i].focus(); }
    if(clients.openWindow) return clients.openWindow(target);
  }));
});
