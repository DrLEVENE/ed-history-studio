// Keeps a copy of the page files so the tool opens without a connection.
// Network first: when online you always get the latest version; the copy is used only offline.
const CACHE = 'ed-history-v84';
const FILES = ['./', './index.html', './styles.css', './app.js', './grammar.js', './record.js', './xray.js', './ecgread.js', './ecgtrace.js', './ecgai.js', './ecg.js', './scores.js', './photo.js', './labs.js', './dx.js', './meds.js', './yn.js', './sync.js', './vendor/qrcode/qrcode.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(hit => hit || caches.match('./index.html'))));
});
