/* Stock Count offline cache (only for the /stock page). Version 1 */
var CACHE = 'stock-offline-v1';
var PRE = ['/stock', '/stock.html',
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRE.map(function (u) {
      var cross = u.indexOf('http') === 0;
      return fetch(u, cross ? { mode: 'no-cors' } : { cache: 'reload' }).then(function (r) { return c.put(u, r); }).catch(function () {});
    }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('stock-offline-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var same = url.origin === self.location.origin;
  var page = same && (url.pathname === '/stock' || url.pathname === '/stock.html' || url.pathname === '/stock/');
  var lib = /(^|\.)gstatic\.com$/.test(url.hostname) || /(^|\.)googleapis\.com$/.test(url.hostname);
  if (!page && !lib) return;
  if (page) {
    /* the page: network first (so updates arrive), cache when offline */
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok) { var c = r.clone(); caches.open(CACHE).then(function (ch) { ch.put('/stock', c); }); }
      return r;
    }).catch(function () { return caches.match('/stock').then(function (h) { return h || caches.match('/stock.html'); }); }));
    return;
  }
  /* scripts and fonts: cache first, update in background */
  e.respondWith(caches.open(CACHE).then(function (ch) {
    return ch.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) ch.put(req, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
