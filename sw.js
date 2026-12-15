/* HR 203 update helper (sw.js).
   Keeps the version a member is using until they tap "Update Now".
   Covers every page listed in PAGES. Safety: open any page with ?nosw=1 to switch this helper off. */
var CUR = 'hr203-current';
var PAGES = ['index.html', 'department.html', 'dept-app.html', 'payroll.html', 'assetmanagement.html', 'todolist.html', 'maintenance.html'];

function baseUrl() { return new URL('./', self.location); }
function nameOf(req) {
  if (req.mode !== 'navigate') return null;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return null;
  var base = baseUrl().pathname;
  if (u.pathname.indexOf(base) !== 0) return null;
  var n = u.pathname.slice(base.length) || 'index.html';
  return PAGES.indexOf(n) >= 0 ? n : null;
}
function key(n) { return new Request(new URL('./' + n, self.location).href); }
function fresh(n) { return fetch(new Request(new URL('./' + n, self.location).href + '?_s=' + Date.now(), { cache: 'no-store' })); }

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CUR).then(function (c) {
    return Promise.all(PAGES.map(function (n) {
      return c.match(key(n)).then(function (hit) {
        if (hit) return;
        return fresh(n).then(function (r) { if (r && r.ok) return c.put(key(n), r); }).catch(function () {});
      });
    }));
  }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request, n = nameOf(req);
  if (!n) return;
  if (/[?&]nosw=1/.test(new URL(req.url).search)) {
    e.respondWith(caches.delete(CUR).then(function () { return self.registration.unregister(); }).then(function () { return fetch(new Request(new URL(req.url).pathname, { cache: 'no-store' })); }));
    return;
  }
  e.respondWith(caches.open(CUR).then(function (c) {
    return c.match(key(n)).then(function (hit) {
      if (hit) return hit;
      return fresh(n).then(function (r) {
        if (r && r.ok) c.put(key(n), r.clone());
        return r;
      }).catch(function () { return Response.error(); });
    });
  }));
});

self.addEventListener('message', function (e) {
  var d = e.data || {}, port = e.ports && e.ports[0];
  if (d.type !== 'apply') return;
  e.waitUntil(caches.open(CUR).then(function (c) {
    return Promise.all(PAGES.map(function (n) {
      return fresh(n).then(function (r) { if (!r || !r.ok) throw new Error(n); return c.put(key(n), r); }).then(function () { return true; }, function () { return n === 'index.html' ? Promise.reject(new Error('index')) : false; });
    }));
  }).then(function () { if (port) port.postMessage({ ok: true }); }).catch(function () { if (port) port.postMessage({ ok: false }); }));
});
