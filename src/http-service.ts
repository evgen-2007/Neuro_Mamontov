import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from "./config.js";
import { HttpError, NetworkError, NotFoundError, ParseError } from "./errors.js";
import { isDisease, parseList, parseOne } from "./parse.js";
import { retry } from "./retry.js";
export type FetchFn = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
export function buildUrl(base: string, resource: string, id?: string): URL { const root = new URL(base.endsWith("/") ? base : base + "/"); return new URL(id === undefined ? resource : resource + "/" + encodeURIComponent(id), root); }
export function buildSearchParams(query: string): URLSearchParams {
 const params = new URLSearchParams(); const normalized = query.trim().toLocaleLowerCase("uk-UA").replace(/\s+/g, " ");
 if (normalized) params.set("_where", JSON.stringify({ or: [{ title: { contains: normalized } }, { code: { contains: normalized } }, { category: { contains: normalized } }, { text: { contains: normalized } }] }));
 return params;
}
async function requestText(fetchFn: FetchFn, url: URL, signal: AbortSignal): Promise<string> {
 let response: Response;
 try { response = await fetchFn(url, { signal, headers: { Accept: "application/json" } }); }
 catch (error: unknown) { if (signal.aborted) throw signal.reason ?? error; throw new NetworkError("Не вдалося отримати відповідь від сервера", { cause: error }); }
 if (!response.ok) throw new HttpError(response.status);
 try { return await response.text(); } catch (error: unknown) { if (signal.aborted) throw signal.reason ?? error; throw new NetworkError("Не вдалося прочитати відповідь сервера", { cause: error }); }
}
function parseJson<T>(text: string, guard: (value: unknown) => value is T): T {
 let value: unknown; try { value = JSON.parse(text) as unknown; } catch (error: unknown) { throw new ParseError("Відповідь сервера не є коректним JSON", { cause: error }); }
 try { return parseOne(value, guard); } catch (error: unknown) { throw new ParseError("Сервер повернув дані невідомого формату", { cause: error }); }
}
function parseJsonList<T>(text: string, guard: (value: unknown) => value is T): T[] {
 let value: unknown; try { value = JSON.parse(text) as unknown; } catch (error: unknown) { throw new ParseError("Відповідь сервера не є коректним JSON", { cause: error }); }
 if (!Array.isArray(value)) throw new ParseError("Сервер повернув не список");
 const parsed = parseList(value, guard); if (parsed.length !== value.length) throw new ParseError("Список містить записи невідомого формату"); return parsed;
}
export interface AuxiliaryRecord { id: string; diseaseId: string; title: string; content: string; }
function isAuxiliaryRecord(value: unknown): value is AuxiliaryRecord { return typeof value === "object" && value !== null && "id" in value && typeof value.id === "string" && "diseaseId" in value && typeof value.diseaseId === "string" && "title" in value && typeof value.title === "string" && "content" in value && typeof value.content === "string"; }
export function createHttpService(fetchFn: FetchFn = fetch, baseUrl = API_BASE_URL, timeoutMs = REQUEST_TIMEOUT_MS): DiseaseService & { getAuxiliaryByDisease(id: string, signal?: AbortSignal): Promise<AuxiliaryRecord[]> } {
 async function getText(url: URL, parentSignal?: AbortSignal): Promise<string> {
  return retry(async () => {
   const controller = new AbortController(); const onAbort = () => controller.abort(parentSignal?.reason);
   if (parentSignal?.aborted) onAbort(); else parentSignal?.addEventListener("abort", onAbort, { once: true });
   const timer = setTimeout(() => controller.abort(new DOMException("Час очікування минув", "TimeoutError")), timeoutMs);
   try { return await requestText(fetchFn, url, controller.signal); } finally { clearTimeout(timer); parentSignal?.removeEventListener("abort", onAbort); }
  }, { signal: parentSignal });
 }
 async function list(resource: string, query = "", signal?: AbortSignal): Promise<Disease[]> {
  const url = buildUrl(baseUrl, resource); buildSearchParams(query).forEach((value, key) => url.searchParams.set(key, value)); return parseJsonList(await getText(url, signal), isDisease);
 }
 return {
  getDiseases: signal => list("diseases", "", signal),
  searchDiseases: (query, signal) => list("diseases", query, signal),
  async getDiseasesByCategory(category, signal) { const url = buildUrl(baseUrl, "diseases"); url.searchParams.set("category", category); return parseJsonList(await getText(url, signal), isDisease); },
  async getDisease(id, signal) { try { return parseJson(await getText(buildUrl(baseUrl, "diseases", id), signal), isDisease); } catch (error: unknown) { if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id); throw error; } },
  async getAuxiliaryByDisease(id, signal) { const url = buildUrl(baseUrl, "auxiliary"); url.searchParams.set("diseaseId", id); return parseJsonList(await getText(url, signal), isAuxiliaryRecord); }
 };
}
