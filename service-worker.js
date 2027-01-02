'use strict';

const CACHE_NAME = 'neuro-guide-offline-v43';
const CORE_FILES = [
    './',
    './index.html',
    './catalog.html',
    './glossary.html', './en/glossary.html', './pl/glossary.html',
    './scripts/glossary.js', './styles/glossary.css', './styles/catalog-enhancements.css',
    './symptoms.html',
    './neurology-assistant.html', './scripts/neurology-assistant.js', './styles/neurology-assistant.css',
    './scripts/symptoms-page.js', './scripts/home-interactive.js',
    './scripts/telegram-invite.js',
    './styles/telegram-invite.css',
    './details.html',
    './scripts/motion.js',
    './scripts/catalog-page.js',
    './scripts/catalog-details.js',
    './api/db.seed.json',
    './styles/style.css',
    './scripts/offline-images.js',
    './scripts/theme.js',
    './scripts/language-switcher.js',
    './scripts/mortality-chart.js',
    './about.html',
    './developer.html',
    './Asset/eugenmamontov.jpg',
    './en/about.html',
    './pl/about.html',
    './contacts.html',
    './en/contacts.html',
    './pl/contacts.html',
    './no_internet.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(CORE_FILES))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(key => key.startsWith('neuro-guide-offline-') && key !== CACHE_NAME).map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // This request deliberately bypasses the offline cache: it checks that
    // the hosted site is genuinely reachable, not merely that a cached file exists.
    // Media requests (especially MP4/Range requests) must bypass Cache Storage.
    // Cache.put() rejects partial 206 responses, which previously caused the
    // catch block below to replace a valid video response with 503 Offline.
    if (
        request.destination === 'video' ||
        request.destination === 'audio' ||
        /\.(mp4|webm|ogg|mp3|m4a|wav)$/i.test(url.pathname)
    ) {
        event.respondWith(fetch(request));
        return;
    }

    if (url.searchParams.has('__connection_check')) {
        event.respondWith(fetch(request, { cache: 'no-store' }));
        return;
    }

    // Always refresh images from the network while online. This prevents a
    // previously cached classification photo from masking a newly uploaded
    // image with the same filename; the cache remains an offline fallback.
    if (
        request.destination === 'image' ||
        /\\.(avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname)
    ) {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            try {
                const response = await fetch(request, { cache: 'no-store' });
                if (response && response.ok) await cache.put(request, response.clone());
                return response;
            } catch (_) {
                return (await cache.match(request)) ||
                    new Response('', { status: 503, statusText: 'Offline' });
            }
        })());
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);

        if (request.mode === 'navigate') {
            try {
                const response = await fetch(request);
                if (response && response.ok) await cache.put(request, response.clone());
                return response;
            } catch (_) {
                return (await cache.match(request)) ||
                    (await cache.match('./index.html')) ||
                    new Response('Немає доступу до збереженої сторінки. Відкрийте сайт один раз із підключенням до інтернету.', {
                        status: 503,
                        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
                    });
            }
        }

        const cached = await cache.match(request);
        if (cached) return cached;

        try {
            const response = await fetch(request);
            if (response && response.ok) await cache.put(request, response.clone());
            return response;
        } catch (_) {
            return new Response('', { status: 503, statusText: 'Offline' });
        }
    })());
});

self.addEventListener('message', event => {
    const data = event.data || {};
    if (data.type !== 'CACHE_CURRENT_PAGE' || typeof data.url !== 'string') return;
    const pageUrl = new URL(data.url);
    if (pageUrl.origin !== self.location.origin) return;
    event.waitUntil((async () => {
        try {
            const response = await fetch(pageUrl.href, { cache: 'no-store' });
            if (response && response.ok) {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(pageUrl.href, response.clone());
            }
        } catch (_) {
            // The page may already be available from cache; do not fail setup.
        }
    })());
});
