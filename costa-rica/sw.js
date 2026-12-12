const CACHE = 'costa-rica-2026-v1';
const files = ['index.html', 'roteiro.pdf', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
const base = self.registration.scope;
const urls = files.map(file => new URL(file, base).href);

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const key = url.href === base ? urls[0] : url.href;
  if (!urls.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(key, {cache: 'no-cache', signal: AbortSignal.timeout(6000)});
      if (response.ok && !response.redirected) {
        await cache.put(key, response.clone()).catch(() => {});
        return response;
      }
      return await cache.match(key) || response;
    } catch {
      return await cache.match(key) || Response.error();
    }
  })());
});
