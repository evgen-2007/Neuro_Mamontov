const numberFormatter = new Intl.NumberFormat('uk-UA');
const compactNumberFormatter = new Intl.NumberFormat('uk-UA', {
    notation: 'compact',
    maximumFractionDigits: 1
});
const currencyFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0
});
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
});

export function formatPriceUah(amount) {
    return currencyFormatter.format(Number(amount) || 0);
}

export function formatDateUk(isoDate) {
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return String(isoDate ?? '');
    return dateFormatter.format(parsed);
}

export function formatQuantity(value, { compact = false } = {}) {
    const num = Number(value) || 0;
    return compact ? compactNumberFormatter.format(num) : numberFormatter.format(num);
}

export function createCatalogCardElement(item, templateEl, favoriteIds = new Set(), expandedIds = new Set()) {
    const fragment = templateEl.content.cloneNode(true);
    const article = fragment.querySelector('[data-catalog-card]');
    if (article) {
        article.dataset.id = item.id;
    }

    const img = fragment.querySelector('[data-field="image"]');
    if (img) {
        img.src = item.image;
        img.alt = item.title;
    }

    const titleLink = fragment.querySelector('[data-field="title-link"]');
    if (titleLink) {
        titleLink.textContent = item.title;
        titleLink.href = `detail.html?id=${encodeURIComponent(item.id)}`;
    }

    const icdEl = fragment.querySelector('[data-field="icd"]');
    if (icdEl) {
        icdEl.textContent = `МКХ-11: ${item.icdCode}`;
    }

    const categoryEl = fragment.querySelector('[data-field="category"]');
    if (categoryEl) {
        categoryEl.textContent = item.category;
    }

    const summaryEl = fragment.querySelector('[data-field="summary"]');
    if (summaryEl) {
        summaryEl.textContent = item.summary;
    }

    const casesEl = fragment.querySelector('[data-field="cases"]');
    if (casesEl) {
        casesEl.textContent = formatQuantity(item.casesCount, { compact: true });
    }

    const costEl = fragment.querySelector('[data-field="cost"]');
    if (costEl) {
        costEl.textContent = formatPriceUah(item.estimatedCostUah);
    }

    const dateEl = fragment.querySelector('[data-field="updatedAt"]');
    if (dateEl) {
        dateEl.textContent = formatDateUk(item.updatedAt);
        dateEl.dateTime = item.updatedAt;
    }

    const isExpanded = expandedIds.has(item.id);
    const descEl = fragment.querySelector('[data-field="description"]');
    if (descEl) {
        descEl.textContent = item.description;
        descEl.hidden = !isExpanded;
    }

    const descBtn = fragment.querySelector('[data-action="toggle-description"]');
    if (descBtn) {
        descBtn.setAttribute('aria-expanded', String(isExpanded));
        descBtn.textContent = isExpanded ? 'Сховати опис' : 'Показати опис';
    }

    const isFavorite = favoriteIds.has(item.id);
    const favBtn = fragment.querySelector('[data-action="toggle-favorite"]');
    if (favBtn) {
        favBtn.setAttribute('aria-pressed', String(isFavorite));
        favBtn.textContent = isFavorite ? '★ У вибраному' : '☆ У вибране';
    }

    return fragment;
}

export function renderCatalogList(listEl, templateEl, items, state = {}) {
    const favoriteIds = state.favoriteIds instanceof Set ? state.favoriteIds : new Set();
    const expandedIds = state.expandedIds instanceof Set ? state.expandedIds : new Set();

    listEl.replaceChildren();

    if (!Array.isArray(items) || items.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'catalog-empty-state';
        emptyState.setAttribute('role', 'status');
        emptyState.textContent = 'За обраними критеріями позицій каталогу не знайдено.';
        listEl.appendChild(emptyState);
        return;
    }

    const batch = document.createDocumentFragment();
    for (const item of items) {
        batch.appendChild(createCatalogCardElement(item, templateEl, favoriteIds, expandedIds));
    }
    listEl.appendChild(batch);
}