import { delay } from "../src/delay.js";
import { ServiceError, NotFoundError } from "../src/errors.js";
import { parseList, isDisease } from "../src/parse.js";
import { CATALOG_ITEMS } from "../scripts/catalog-data.js";
import { REVIEWS_DATA } from "../src/reviews-data.js";
import { createMockService, readMockOptions } from "../src/mock-service.js";
import { createLatestRequest, withTimeout } from "../src/latest-request.js";
import { loadDetails } from "../src/details-loader.js";
import type { DiseaseService } from "../src/disease-service.js";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error("Assertion failed: " + message);
}
async function expectReject(operation: Promise<unknown>, predicate: (error: unknown) => boolean, message: string): Promise<void> {
  try { await operation; }
  catch (error: unknown) { assert(predicate(error), message); return; }
  throw new Error("Assertion failed: " + message + " (promise fulfilled)");
}
async function checkDelayAbortBeforeStart(): Promise<void> {
  const controller = new AbortController(); controller.abort();
  await expectReject(delay(20, controller.signal), error => error instanceof DOMException && error.name === "AbortError", "delay скасовується до запуску");
}
async function checkDelayAbortDuringWait(): Promise<void> {
  const controller = new AbortController(); const pending = delay(1000, controller.signal); controller.abort();
  await expectReject(pending, error => error instanceof DOMException && error.name === "AbortError", "delay скасовується під час очікування");
}
async function checkDelayTimeout(): Promise<void> {
  await expectReject(delay(1000, AbortSignal.timeout(10)), error => error instanceof DOMException && error.name === "TimeoutError", "AbortSignal.timeout");
}
function service(failureRate = 0): DiseaseService {
  return createMockService(CATALOG_ITEMS, REVIEWS_DATA, { minDelay: 0, maxDelay: 0, failureRate, random: () => 0 });
}
async function checkWithTimeout(): Promise<void> {
  await expectReject(
    withTimeout(signal => delay(1000, signal), 20),
    error => error instanceof DOMException && error.name === "TimeoutError",
    "withTimeout зупиняє довгий запит"
  );
}
async function checkAllDiseases(): Promise<void> {
  const result = await service().getDiseases(); assert(result.length === CATALOG_ITEMS.length, "сервіс повертає всі позиції");
}
async function checkNotFound(): Promise<void> {
  await expectReject(service().getDisease("missing-id"), error => error instanceof NotFoundError && error.id === "missing-id", "NotFoundError містить id");
}
async function checkFailure(): Promise<void> {
  await expectReject(service(1).getDisease("missing-id"), error => error instanceof ServiceError && !(error instanceof NotFoundError), "failureRate=1 повертає ServiceError");
}
async function checkParseList(): Promise<void> {
  const parsed = parseList([CATALOG_ITEMS[0], null, { id: "bad" }], isDisease);
  assert(parsed.length === 1, "parseList відкидає некоректні елементи");
  assert(parseList("invalid", isDisease).length === 0, "parseList для не-масиву повертає []");
}
async function checkDetailsPartial(): Promise<void> {
  const base = service();
  const altered: DiseaseService = { ...base, getReviews: async (): Promise<never> => { throw new ServiceError("offline"); } };
  const result = await loadDetails(altered, "ischemic-stroke");
  assert(result.reviews === null, "відгуки можуть бути недоступні");
}
async function checkDetailsMissing(): Promise<void> {
  await expectReject(loadDetails(service(), "missing"), error => error instanceof NotFoundError, "loadDetails NotFoundError");
}
async function checkLatestRequest(): Promise<void> {
  const latest = createLatestRequest(); let cancelled = false;
  const first = latest.run(async signal => {
    try { await delay(100, signal); return "first"; }
    catch (error: unknown) { cancelled = error instanceof DOMException && error.name === "AbortError"; throw error; }
  });
  const second = latest.run(async () => "second");
  await expectReject(first, () => cancelled, "перший запит скасовано");
  assert(await second === "second", "другий запит виконався");
}
async function checkOptions(): Promise<void> {
  const good = readMockOptions("?delay=100&failureRate=0.4");
  assert(good.delay === 100 && good.failureRate === 0.4, "коректні параметри");
  const bad = readMockOptions("?delay=-1&failureRate=4");
  assert(bad.delay === undefined && bad.failureRate === 0, "некоректні параметри ігноруються");
}
async function checkSearchAndCategory(): Promise<void> {
  const api = service();
  const category = await api.getDiseasesByCategory("Цереброваскулярні захворювання");
  const result = await api.searchDiseases("8B11");
  assert(category.length > 0 && category.every(item => item.category === "Цереброваскулярні захворювання"), "категорія");
  assert(result.some(item => item.id === "ischemic-stroke"), "пошук за кодом");
}
async function checkReviews(): Promise<void> {
  const result = await service().getReviews("ischemic-stroke");
  assert(result.length >= 2, "допоміжні дані відгуків");
}
async function checkTiming(): Promise<void> {
  const api = createMockService(CATALOG_ITEMS, REVIEWS_DATA, { minDelay: 100, maxDelay: 100, failureRate: 0, random: () => 0.5 });
  const start1 = performance.now();
  await api.getDiseases(); await api.getDiseases(); await api.getDiseases();
  const sequential = performance.now() - start1;
  const start2 = performance.now();
  await Promise.all([api.getDiseases(), api.getDiseases(), api.getDiseases()]);
  const parallel = performance.now() - start2;
  console.log("Послідовно, мс:", Math.round(sequential));
  console.log("Паралельно, мс:", Math.round(parallel));
  assert(parallel * 2 <= sequential + 40, "паралельні запити щонайменше вдвічі швидші");
}
export async function runChecks(): Promise<void> {
  const checks: Array<[string, () => Promise<void>]> = [
    ["delay abort before start", checkDelayAbortBeforeStart], ["delay abort while waiting", checkDelayAbortDuringWait],
    ["delay AbortSignal.timeout", checkDelayTimeout], ["withTimeout", checkWithTimeout], ["all diseases", checkAllDiseases],
    ["NotFoundError", checkNotFound], ["ServiceError", checkFailure], ["parseList", checkParseList],
    ["partial details", checkDetailsPartial], ["details NotFoundError", checkDetailsMissing],
    ["latest request", checkLatestRequest], ["readMockOptions", checkOptions],
    ["search and category", checkSearchAndCategory], ["reviews", checkReviews], ["timing", checkTiming]
  ];
  for (const [name, check] of checks) { await check(); console.log("✓", name); }
  console.log("Успішно виконано перевірок:", checks.length);
}
void (async (): Promise<void> => { await runChecks(); })().catch((error: unknown) => console.error("Помилка перевірок:", error));
