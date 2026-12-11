// 한 번 열어 두면 신호가 없어도 화면이 뜨게 함. 신호가 있으면 새 버전을 먼저 받음.
var CACHE = 'geomsu-v1';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png', './vendor/barcode-detector.js', './vendor/zxing_reader.wasm'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var cached = function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
  };
  var net = fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  });
  var slow = new Promise(function (resolve) { setTimeout(resolve, 3000); }).then(cached);
  e.respondWith(Promise.race([net.catch(cached), slow.then(function (r) { return r || net; })]));
});
