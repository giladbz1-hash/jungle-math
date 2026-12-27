// משחק בלי אינטרנט: מגישים מהמטמון ומרעננים ברקע. מעלים את המספר כשמשנים קבצים.
const V = 'space-english-1', FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'js/main.js', 'js/world.js', 'js/learn.js', 'js/content.js', 'js/store.js', 'js/audio.js', 'voice/en.mp3', 'voice/en.json', '../lib/three.module.min.js', '../fonts/hebrew-600.woff2', '../fonts/hebrew-800.woff2', '../fonts/latin-600.woff2', '../fonts/latin-800.woff2'];
const MINE = new Set(FILES.map(f => new URL(f, self.registration.scope).href));
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('space-english-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !MINE.has(url)) return;
  const net = fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(url, c)); } return r; });
  e.waitUntil(net.catch(() => {})); e.respondWith(caches.open(V).then(c => c.match(url)).then(m => m || net));
});
