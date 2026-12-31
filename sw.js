const CACHE_NAME = 'elvaris-admin-pwa-v1';
const OFFLINE_URL = './offline.html';
const APP_SHELL = [OFFLINE_URL, './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Never cache the admin HTML or API responses: authentication and live data
  // must be fetched from the server. Offline users get a neutral offline page.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  if (url.pathname.endsWith('/manifest.webmanifest') || /\/icons\/icon-(192|512)\.png$/.test(url.pathname) || url.pathname.endsWith('/offline.html')) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
