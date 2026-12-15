/* HR 203 update helper (sw.js).
   Keeps the version a member is using until they tap "Update Now".
   Safety: open the site with ?nosw=1 to switch this helper off and clear its saved copy. */
var CUR = 'hr203-current', PAGE = null;

function isPage(req) {
  if (req.mode !== 'navigate') return false;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return false;
  var base = new URL('./', self.location).pathname;
  return u.pathname === base || u.pathname === base + 'index.html';
}
function key() { return new Request(new URL('./index.html', self.location).href); }

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CUR).then(function (c) {
    return c.match(key()).then(function (hit) {
      if (hit) return;
      return fetch(new Request(new URL('./index.html', self.location).href + '?_s=' + Date.now(), { cache: 'no-store' })).then(function (r) { if (r && r.ok) return c.put(key(), r); }).catch(function () {});
    });
  }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (!isPage(req)) return;
  var q = new URL(req.url).search;
  if (/[?&]nosw=1/.test(q)) {
    e.respondWith(caches.delete(CUR).then(function () { return self.registration.unregister(); }).then(function () { return fetch(new Request(new URL(req.url).pathname, { cache: 'no-store' })); }));
    return;
  }
  e.respondWith(caches.open(CUR).then(function (c) {
    return c.match(key()).then(function (hit) {
      if (hit) return hit;
      return fetch(new Request(req.url, { cache: 'no-store' })).then(function (r) {
        if (r && r.ok) c.put(key(), r.clone());
        return r;
      }).catch(function () { return Response.error(); });
    });
  }));
});

self.addEventListener('message', function (e) {
  var d = e.data || {}, port = e.ports && e.ports[0];
  if (d.type !== 'apply') return;
  e.waitUntil(fetch(new Request(new URL('./index.html', self.location).href + '?_s=' + Date.now(), { cache: 'no-store' })).then(function (r) {
    if (!r || !r.ok) throw new Error('bad');
    return caches.open(CUR).then(function (c) { return c.put(key(), r.clone()); });
  }).then(function () { if (port) port.postMessage({ ok: true }); }).catch(function () { if (port) port.postMessage({ ok: false }); }));
});
