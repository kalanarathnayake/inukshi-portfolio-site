/* Offline shell for the admin. Serves the editor's own files from cache when
   offline and refreshes them in the background. Never touches GitHub API
   calls or the public site. Bump VERSION when you change admin files. */
const VERSION = 'inukshi-admin-v13';
const SHELL = [
  './', 'index.html', 'admin.css', 'admin.js', 'schema.js',
  'fonts/cormorant-garamond-latin-600-normal.woff2', 'fonts/cormorant-garamond-latin-700-normal.woff2',
  'fonts/cormorant-garamond-latin-600-italic.woff2', 'fonts/cormorant-garamond-latin-700-italic.woff2',
  'fonts/geist-sans-latin-400-normal.woff2', 'fonts/geist-sans-latin-500-normal.woff2',
  'fonts/geist-sans-latin-600-normal.woff2', 'fonts/geist-sans-latin-700-normal.woff2',
  'fonts/geist-mono-latin-500-normal.woff2',
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope);
  if (!url.pathname.startsWith(scope.pathname)) return;               // only the admin's own files
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit ? (e.waitUntil(net), hit) : (await net) || cache.match('index.html');
  }));
});
