// משחק בלי אינטרנט: מגישים מהמטמון ומרעננים ברקע. מעלים את המספר כשמשנים קבצים.
const V = 'jungle-math-10', FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'js/main.js', 'js/world.js', 'js/shop.js', 'js/questions.js', 'js/store.js', 'js/audio.js', 'voice/he.mp3', 'voice/he.json', 'lib/three.module.min.js', 'fonts/hebrew-600.woff2', 'fonts/hebrew-800.woff2', 'fonts/latin-600.woff2', 'fonts/latin-800.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jungle-math-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  e.waitUntil(net.catch(() => {})); e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(m => m || net));
});
