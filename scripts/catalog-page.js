import { CATALOG_ITEMS } from './catalog-data.js';
import { renderCatalogList } from './catalog-render.js';

const FAVORITES_STORAGE_KEY = 'neuro_guide_favorites';

function loadInitialFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) {
        return new Set();
    }
}

function saveFavorites(favSet) {
    try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...favSet]));
    } catch (_) {}
}

function updateFavoritesLiveRegion(countEl, count) {
    if (countEl) {
        countEl.textContent = String(count);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const listEl = document.getElementById('catalogList');
    const templateEl = document.getElementById('catalogCardTemplate');
    const countEl = document.getElementById('favoritesCount');

    if (!listEl || !templateEl) return;

    const state = {
        items: CATALOG_ITEMS,
        favoriteIds: loadInitialFavorites(),
        expandedIds: new Set()
    };

    function rerender() {
        renderCatalogList(listEl, templateEl, state.items, {
            favoriteIds: state.favoriteIds,
            expandedIds: state.expandedIds
        });
        updateFavoritesLiveRegion(countEl, state.favoriteIds.size);
    }

    // Один делегований обробник на списку карток
    listEl.addEventListener('click', (event) => {
        const actionBtn = event.target.closest('[data-action]');
        if (!actionBtn || !listEl.contains(actionBtn)) return;

        const cardEl = actionBtn.closest('[data-catalog-card]');
        const itemId = cardEl?.dataset?.id;
        if (!itemId) return;

        const action = actionBtn.dataset.action;

        if (action === 'toggle-favorite') {
            if (state.favoriteIds.has(itemId)) {
                state.favoriteIds.delete(itemId);
            } else {
                state.favoriteIds.add(itemId);
            }
            saveFavorites(state.favoriteIds);
            rerender();
        } else if (action === 'toggle-description') {
            if (state.expandedIds.has(itemId)) {
                state.expandedIds.delete(itemId);
            } else {
                state.expandedIds.add(itemId);
            }
            rerender();
        }
    });

    rerender();
});