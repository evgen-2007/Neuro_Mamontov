(function () {
    const SUBDIR_PATTERN = /\/(infectious|traumatic|demyelinating|cerebrovascular|neurodegenerative|epilepsy|headache)\//;
    const OFFLINE_IMAGE_NAME = 'no_internet.png';
    const OVERLAY_ID = 'offline-fullscreen-overlay';

    function getPrefix() {
        const path = window.location.pathname.replace(/\\/g, '/');
        return SUBDIR_PATTERN.test(path) ? '../' : '';
    }

    function getOfflineSrc() {
        return getPrefix() + OFFLINE_IMAGE_NAME;
    }

    function ensureOverlay() {
        let overlay = document.getElementById(OVERLAY_ID);
        if (overlay) {
            return overlay;
        }

        overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.className = 'offline-fullscreen-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', "Немає з'єднання з інтернетом");
        overlay.hidden = true;

        const img = document.createElement('img');
        img.src = getOfflineSrc();
        img.alt = "Немає з'єднання з інтернетом";
        img.className = 'offline-fullscreen-img';

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'offline-retry-btn';
        retryBtn.textContent = 'Перевірити з’єднання та оновити';
        retryBtn.addEventListener('click', function () {
            window.location.reload();
        });

        overlay.appendChild(img);
        overlay.appendChild(retryBtn);

        const targetParent = document.body || document.documentElement;
        targetParent.appendChild(overlay);
        return overlay;
    }

    function showFullscreenOffline() {
        const overlay = ensureOverlay();
        const img = overlay.querySelector('img');
        if (img) {
            const desiredSrc = getOfflineSrc();
            if (img.getAttribute('src') !== desiredSrc) {
                img.setAttribute('src', desiredSrc);
            }
        }
        overlay.hidden = false;
        document.documentElement.classList.add('is-offline-locked');
    }

    function hideFullscreenOffline() {
        const overlay = document.getElementById(OVERLAY_ID);
        if (overlay) {
            overlay.hidden = true;
        }
        document.documentElement.classList.remove('is-offline-locked');
    }

    function syncOfflineState() {
        if (navigator.onLine === false) {
            showFullscreenOffline();
        } else {
            hideFullscreenOffline();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncOfflineState);
    } else {
        syncOfflineState();
    }

    window.addEventListener('offline', showFullscreenOffline);
    window.addEventListener('online', hideFullscreenOffline);
})();