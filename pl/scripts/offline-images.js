(function () {
    'use strict';

    const OVERLAY_ID = 'offline-fullscreen-overlay';
    const STORAGE_KEY = 'neuro-guide-offline';
    const PROBE_TIMEOUT = 5000;
    const scriptUrl = document.currentScript && document.currentScript.src
        ? new URL(document.currentScript.src)
        : new URL('scripts/offline-images.js', window.location.href);
    const siteRoot = new URL('../', scriptUrl);
    const offlineImageUrl = new URL('no_internet.png', siteRoot).href;
    let checking = false;

    function setOfflineFlag(value) {
        try {
            if (value) localStorage.setItem(STORAGE_KEY, '1');
            else localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
    }

    function ensureOverlay() {
        let overlay = document.getElementById(OVERLAY_ID);
        if (overlay) return overlay;

        overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.className = 'offline-fullscreen-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', "Brak połączenia z Internetem");

        const img = document.createElement('img');
        img.src = offlineImageUrl;
        img.alt = "Brak połączenia z Internetem";
        img.className = 'offline-fullscreen-img';

        const message = document.createElement('p');
        message.className = 'offline-message';
        message.textContent = "Brak połączenia internetowego. Sprawdź sieć i spróbuj jeszcze raz.";

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'offline-retry-btn';
        retryBtn.textContent = 'Połączenie testowe';
        retryBtn.addEventListener('click', async function () {
            retryBtn.disabled = true;
            retryBtn.textContent = 'Sprawdźmy...';
            const connected = await checkInternet();
            retryBtn.disabled = false;
            retryBtn.textContent = connected ? 'Przywrócone połączenie - Aktualizacja' : 'Brak połączenia - powtórz';
            if (connected) window.location.reload();
        });

        overlay.appendChild(img);
        overlay.appendChild(message);
        overlay.appendChild(retryBtn);
        (document.body || document.documentElement).appendChild(overlay);
        return overlay;
    }

    function showOffline() {
        setOfflineFlag(true);
        ensureOverlay().hidden = false;
        document.documentElement.classList.add('is-offline-locked');
    }

    function hideOffline() {
        const overlay = document.getElementById(OVERLAY_ID);
        if (overlay) overlay.hidden = true;
        document.documentElement.classList.remove('is-offline-locked');
        setOfflineFlag(false);
    }

    async function checkInternet() {
        if (checking) return false;
        checking = true;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), PROBE_TIMEOUT);
        try {
            const probeUrl = new URL('no_internet.png', siteRoot);
            probeUrl.searchParams.set('__connection_check', String(Date.now()));
            const response = await fetch(probeUrl.href, {
                method: 'GET',
                cache: 'no-store',
                credentials: 'same-origin',
                signal: controller.signal
            });
            if (!response.ok) throw new Error('Network probe failed');
            hideOffline();
            return true;
        } catch (_) {
            showOffline();
            return false;
        } finally {
            clearTimeout(timeout);
            checking = false;
        }
    }

    function start() {
        let wasOffline = false;
        try { wasOffline = localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) {}
        if (wasOffline || navigator.onLine === false) showOffline();
        checkInternet();

        window.addEventListener('offline', showOffline);
        window.addEventListener('online', checkInternet);
        window.setInterval(function () {
            if (navigator.onLine !== false) checkInternet();
        }, 15000);

        // Install a same-origin cache so a previously visited page and its
        // offline illustration can still open after a reload without internet.
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register(new URL('../service-worker.js', scriptUrl).href)
                .then(() => navigator.serviceWorker.ready)
                .then(registration => {
                    const worker = registration.active || registration.waiting;
                    if (worker) worker.postMessage({ type: 'CACHE_CURRENT_PAGE', url: window.location.href });
                })
                .catch(error => console.warn('Nie można zarejestrować pamięci podręcznej:', error));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();