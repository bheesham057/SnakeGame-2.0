const CACHE_NAME = 'snakemania-arcade-v3';
const APP_SHELL = [
    './',
    './index.html',
    './css/style.css',
    './js/index.js',
    './manifest.webmanifest',
    './assets/icon.svg',
    './assets/audio/pixel-drift.wav',
    './assets/audio/neon-afterglow.wav',
    './assets/audio/midnight-circuit.wav',
    './assets/audio/mint-condition.wav',
    './assets/audio/last-life.wav'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
        ))
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
    event.respondWith(caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
            if (response.ok) {
                const copy = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
            }
            return response;
        }).catch(error => {
            if (request.mode === 'navigate') return caches.match('./index.html');
            throw error;
        });
    }));
});
