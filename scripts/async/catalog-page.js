import { createDiseaseService } from "./service-factory.js";
import { createLatestRequest, withTimeout } from "./latest-request.js";
import { debounce } from "./debounce.js";
import { DEFAULT_STATE, applyCatalogState } from "./filters.js";
import { renderCatalogList } from "../catalog-render.js";

const FAVORITES_STORAGE_KEY = "neuro_guide_favorites";

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter(value => typeof value === "string") : []);
  } catch (error) {
    console.error("Не вдалося прочитати обране:", error);
    return new Set();
  }
}
function saveFavorites(ids) {
  try { localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...ids])); }
  catch (error) { console.error("Не вдалося зберегти обране:", error); }
}
function pluralize(count) {
  const ten = count % 10, hundred = count % 100;
  if (ten === 1 && hundred !== 11) return "позицію";
  if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return "позиції";
  return "позицій";
}
function init() {
  const list = document.getElementById("catalogList");
  const template = document.getElementById("catalogCardTemplate");
  const search = document.getElementById("diseaseSearch");
  const category = document.getElementById("categoryFilter");
  const sort = document.getElementById("sortFilter");
  const status = document.getElementById("catalogStatus");
  const reset = document.getElementById("resetFilters");
  const favoritesCount = document.getElementById("favoritesCount");
  if (!list || !template || !search || !category || !sort || !status || !reset) return;

  const service = createDiseaseService();
  const latest = createLatestRequest();
  const state = { ...DEFAULT_STATE, items: [], favoriteIds: loadFavorites(), expandedIds: new Set() };

  function render() {
    const visible = applyCatalogState(state.items, state);
    list.setAttribute("aria-busy", "false");
    renderCatalogList(list, template, visible, { favoriteIds: state.favoriteIds, expandedIds: state.expandedIds });
    status.textContent = "Знайдено " + visible.length + " " + pluralize(visible.length) + ".";
    if (favoritesCount) favoritesCount.textContent = String(state.favoriteIds.size);
  }
  function showError(error) {
    console.error("Помилка завантаження каталогу:", error);
    list.setAttribute("aria-busy", "false");
    status.textContent = error?.name === "TimeoutError"
      ? "Сервер не відповів за 5 секунд. Спробуйте ще раз."
      : "Не вдалося завантажити каталог. Спробуйте ще раз.";
  }
  async function loadCatalog(query) {
    try {
      status.textContent = "Завантаження…";
      list.setAttribute("aria-busy", "true");
      await latest.run(async signal => {
        const result = await withTimeout(
          innerSignal => query ? service.searchDiseases(query, innerSignal) : service.getDiseases(innerSignal),
          5000,
          signal
        );
        state.items = result;
        state.query = query;
        render();
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      showError(error);
    }
  }
  const scheduleSearch = debounce(() => { void loadCatalog(search.value.trim()); }, 300);
  search.addEventListener("input", () => { state.query = search.value; scheduleSearch(); });
  category.addEventListener("change", () => { state.category = category.value; render(); });
  sort.addEventListener("change", () => { state.sort = sort.value; render(); });
  reset.addEventListener("click", () => {
    search.value = DEFAULT_STATE.query;
    category.value = DEFAULT_STATE.category;
    sort.value = DEFAULT_STATE.sort;
    Object.assign(state, DEFAULT_STATE);
    void loadCatalog(DEFAULT_STATE.query);
  });
  list.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest("[data-action]");
    if (!button || !list.contains(button)) return;
    const card = button.closest("[data-catalog-card]");
    const id = card?.dataset.id;
    if (!id) return;
    if (button.dataset.action === "toggle-favorite") {
      if (state.favoriteIds.has(id)) state.favoriteIds.delete(id);
      else state.favoriteIds.add(id);
      saveFavorites(state.favoriteIds);
      render();
    } else if (button.dataset.action === "toggle-description") {
      if (state.expandedIds.has(id)) state.expandedIds.delete(id);
      else state.expandedIds.add(id);
      render();
    }
  });
  void loadCatalog(DEFAULT_STATE.query);
}
document.addEventListener("DOMContentLoaded", init);
