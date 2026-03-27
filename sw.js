const CACHE_NAME = 'guaguatime-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/estilo.css',
    '/js/app.js',
    '/js/data.js',
    '/data/rutas.json',
    '/data/condiciones.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});