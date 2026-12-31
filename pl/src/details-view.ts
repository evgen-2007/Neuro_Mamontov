import type { Disease } from "./types/disease.js";
import type { LoadState } from "./load-state.js";
import { describeError } from "./load-state.js";
export function renderDetailsState(root: HTMLElement, state: LoadState<Disease>, retryRequest: () => void): void {
 const loading = root.querySelector<HTMLElement>("[data-details-loading]"); const content = root.querySelector<HTMLElement>("[data-details-content]"); const error = root.querySelector<HTMLElement>("[data-details-error]"); const notFound = root.querySelector<HTMLElement>("[data-details-not-found]");
 if (loading) loading.hidden = state.status !== "loading"; if (content) content.hidden = state.status !== "success"; if (error) error.hidden = state.status !== "error"; if (notFound) notFound.hidden = state.status !== "not-found";
 switch (state.status) {
  case "loading": break;
  case "success": { const title = content?.querySelector<HTMLElement>("[data-disease-title]"); const description = content?.querySelector<HTMLElement>("[data-disease-description]"); if (title) title.textContent = state.data.title; if (description) description.textContent = state.data.rawText; break; }
  case "not-found": break;
  case "empty": break;
  case "error": { const message = error?.querySelector<HTMLElement>("[data-error-message]"); if (message) message.textContent = describeError(state.error).message; const button = error?.querySelector<HTMLButtonElement>("[data-retry]"); if (button) button.onclick = retryRequest; break; }
  default: { const exhaustive: never = state; return exhaustive; }
 }
}
