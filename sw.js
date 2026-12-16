/* जैन पंचांग - ऑफ़लाइन चलने और अपडेट पॉपअप के लिए service worker
   हर नए संस्करण पर नीचे CACHE का नाम बदलें (v3 → v4 ...), तभी पुराने ऐप में अपडेट पॉपअप आएगा। */
var CACHE = 'jain-panchang-v44';
var SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'share-card.js', 'features.js', 'voice.js', 'kundali.js', 'gochar.js', 'anupurvi.js', 'share-full.js', 'jain-panchang-qr.png', 'audio/sutra/README.txt', 'audio/sutra/chattari-mangalam.mp3'];
self.addEventListener('install', function (e) {
  /* skipWaiting यहाँ नहीं: नया संस्करण तब चालू होता है जब यूज़र "अभी अपडेट करें" दबाए */
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }));
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (/version\.json$/.test(u.pathname)) return;      /* संस्करण की जाँच हमेशा सीधे नेटवर्क से */
  var ok = u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!ok) return; /* supabase आदि सीधे नेटवर्क से */
  e.respondWith(caches.match(r).then(function (hit) {
    var net = fetch(r).then(function (res) {
      if (res && (res.status === 200 || res.type === 'opaque')) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
      return res;
    }).catch(function () { return hit || (r.mode === 'navigate' ? caches.match('index.html') : undefined); });
    return hit || net;
  }));
});
