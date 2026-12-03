/* MasterChefHub service worker: pages always come from the network. If there is no connection, show the offline page. */
var OFF = '/offline.html', V = 'mch-off-3';
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.add(OFF); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  /* the Firebase library never changes: serve it from the phone's cache, instantly */
  if (e.request.method === 'GET' && /\/vendor\/firebase\.js$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.open(V).then(function (c) { return c.match(e.request).then(function (h) { return h || fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; }); }); }));
    return;
  }
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () { return caches.match(OFF); }));
});

self.addEventListener('notificationclick', function (e) { e.notification.close(); var u = (e.notification.data && e.notification.data.url) || '/'; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) { for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) { cs[i].focus(); if ('navigate' in cs[i]) cs[i].navigate(u); return; } } return self.clients.openWindow(u); })); });
