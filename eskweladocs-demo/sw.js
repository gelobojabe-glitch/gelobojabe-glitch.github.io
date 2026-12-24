// Lets the site be installed as an app, and shows a clear page when there is no internet.
// Nothing else is saved: pages, requests and student records always come from the network.
const CACHE = 'eskweladocs-offline-2';
const OFFLINE = new URL('offline.html', self.location).href;
self.addEventListener('install', e => {
    self.skipWaiting();
    e.waitUntil(caches.open(CACHE).then(c => c.add(OFFLINE)).catch(() => {}));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('eskweladocs-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
    if (e.request.mode !== 'navigate') return;
    e.respondWith(fetch(e.request).catch(async () => (await caches.match(OFFLINE)) || Response.error()));
});
