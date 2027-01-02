// Keeps a copy of the page files so the tool opens without a connection.
// Network first: when online you always get the latest version; the copy is used only offline.
const CACHE = 'ed-history-v86';
// The picture readers' networks are large and rarely change, so they keep their own cache and survive an app update.
// They contain no patient data. Give a new network a new file name; raise this number only to clear old ones.
const MODELS = 'ed-models-v1', isModel = u => /\/vendor\/(?:ecg|cxr)\/[^/]+\.(?:onnx|wasm|mjs)$/.test(u.pathname) || /ort\.wasm\.min\.js$/.test(u.pathname);
const FILES = ['./', './index.html', './styles.css', './app.js', './grammar.js', './record.js', './viewer.js', './ecgmorph.js', './ecgpatterns.js', './ecgadv.js', './vendor/ecg/norms.json', './dicom.js', './xray.js', './xrread.js', './cxrai.js', './ecgread.js', './ecgtrace.js', './ecgai.js', './ecg.js', './scores.js', './photo.js', './labs.js', './dx.js', './meds.js', './yn.js', './sync.js', './vendor/qrcode/qrcode.js', './validation.html', './validation.js', './vendor/validation.json', './vendor/ecg/model.json', './vendor/cxr/model.json', './review.html', './review.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MODELS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (isModel(new URL(req.url))) { e.respondWith(caches.open(MODELS).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok && res.status === 200) c.put(req, res.clone()); return res; })))); return; }
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(hit => hit || caches.match('./index.html'))));
});
