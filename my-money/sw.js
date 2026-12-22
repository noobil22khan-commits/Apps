// My Money service worker: network first, cache fallback so the app opens offline.
const CACHE = 'mymoney-v21';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'styles/app.css', 'styles/ux.css',
  'scripts/bridge.js', 'scripts/core.js', 'scripts/morph.js', 'scripts/app.js', 'scripts/bind.js', 'scripts/ux.js',
  'scripts/tabs/today.js', 'scripts/tabs/add.js', 'scripts/tabs/month.js', 'scripts/tabs/save.js', 'scripts/tabs/advisor.js', 'scripts/tabs/claims.js', 'scripts/tabs/you.js',
  'icon-180.png', 'icon-192.png', 'icon-512.png'
];

self.addEventListener('install', e => {
  // cache each file separately so one missing file can't block installation
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
