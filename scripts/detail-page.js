import { CATALOG_ITEMS } from './catalog-data.js';
import { formatDateUk, formatPriceUah, formatQuantity } from './catalog-render.js';

export function findCatalogItemById(items, id) {
    if (!id) return null;
    return items.find((item) => item.id === id) || null;
}

export function buildDetailRows(item) {
    return [
        ['Ідентифікатор (id)', item.id],
        ['Код за МКХ-11', item.icdCode],
        ['Категорія', item.category],
        ['Оцінка кількості випадків', formatQuantity(item.casesCount)],
        ['Неврологічний тягар (DALYs, млн)', formatQuantity(item.dalysMillions)],
        ['Орієнтовний базовий пакет', formatPriceUah(item.estimatedCostUah)],
        ['Дата оновлення', formatDateUk(item.updatedAt)]
    ];
}

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const item = findCatalogItemById(CATALOG_ITEMS, id);

    const contentEl = document.getElementById('detailContent');
    const notFoundEl = document.getElementById('detailNotFound');

    if (!item) {
        if (contentEl) contentEl.hidden = true;
        if (notFoundEl) notFoundEl.hidden = false;
        document.title = 'Позицію не знайдено — НейроДовідник';
        return;
    }

    if (notFoundEl) notFoundEl.hidden = true;
    if (contentEl) contentEl.hidden = false;
    document.title = `${item.title} (${item.icdCode}) — НейроДовідник`;

    document.getElementById('detailTitle').textContent = item.title;
    document.getElementById('detailCategory').textContent = item.category;

    const imgEl = document.getElementById('detailImage');
    imgEl.src = item.image;
    imgEl.alt = item.title;

    document.getElementById('detailSummary').textContent = item.summary;
    document.getElementById('detailDescription').textContent = item.description;

    const tbody = document.getElementById('detailSpecsBody');
    tbody.replaceChildren();

    for (const [label, value] of buildDetailRows(item)) {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = label;

        const td = document.createElement('td');
        td.textContent = String(value);

        tr.append(th, td);
        tbody.appendChild(tr);
    }
});