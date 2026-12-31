import type { Disease } from "./types/disease.js";
import type { LoadState } from "./load-state.js";
import { describeError } from "./load-state.js";
export interface CatalogView { root: HTMLElement; list: HTMLElement; empty: HTMLElement; error: HTMLElement; }
export function renderCatalogState(view: CatalogView, state: LoadState<Disease[]>, retryRequest: () => void, resetFilters: () => void): void {
 view.empty.hidden = true; view.error.hidden = true;
 switch (state.status) {
  case "loading": { view.list.setAttribute("aria-busy", "true"); view.list.replaceChildren(); for (let i = 0; i < 6; i += 1) { const card = document.createElement("div"); card.className = "catalog-skeleton"; card.setAttribute("aria-hidden", "true"); view.list.append(card); } break; }
  case "success": { view.list.setAttribute("aria-busy", "false"); view.list.replaceChildren(); for (const item of state.data) { const link = document.createElement("a"); link.className = "card"; link.href = item.url; const title = document.createElement("h3"); title.textContent = item.title; const summary = document.createElement("p"); summary.textContent = item.text; const code = document.createElement("span"); code.textContent = "Код МКХ-11: " + item.code; link.append(title, summary, code); view.list.append(link); } break; }
  case "empty": { view.list.setAttribute("aria-busy", "false"); view.list.replaceChildren(); const message = view.empty.querySelector<HTMLElement>("[data-empty-message]"); if (message) message.textContent = state.query ? "За запитом «" + state.query + "» нічого не знайдено." : "Каталог поки порожній."; const reset = view.empty.querySelector<HTMLButtonElement>("[data-reset-filters]"); if (reset) reset.onclick = resetFilters; view.empty.hidden = false; break; }
  case "error": { view.list.setAttribute("aria-busy", "false"); view.list.replaceChildren(); const info = describeError(state.error); const message = view.error.querySelector<HTMLElement>("[data-error-message]"); if (message) message.textContent = info.message; const button = view.error.querySelector<HTMLButtonElement>("[data-retry]"); if (button) { button.hidden = !info.retryable; button.onclick = retryRequest; } view.error.hidden = false; break; }
  case "not-found": { view.list.setAttribute("aria-busy", "false"); view.list.replaceChildren(); break; }
  default: { const exhaustive: never = state; return exhaustive; }
 }
}
