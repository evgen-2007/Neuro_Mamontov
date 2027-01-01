import { delay } from "../src/delay.js";
import { ServiceError, NotFoundError } from "../src/errors.js";
import { isDisease, parseList, parseOne } from "../src/parse.js";
import { createMockService, readMockOptions } from "../src/mock-service.js";
import { createLatestRequest, withTimeout } from "../src/latest-request.js";
import { loadDetails } from "../src/details-loader.js";
import { prefersReducedMotion, canUseViewTransitions, updateWithTransition, setTransitionName } from "../src/motion.js";
import type { Disease } from "../src/types/disease.js";
import type { DiseaseService } from "../src/disease-service.js";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error("Assertion failed: " + message);
}
async function expectReject(
  operation: Promise<unknown>,
  predicate: (error: unknown) => boolean,
  message: string
): Promise<void> {
  try {
    await operation;
  } catch (error: unknown) {
    assert(predicate(error), message);
    return;
  }
  throw new Error("Assertion failed: " + message + " (promise fulfilled)");
}
const fixture: Disease = {
  id: "test-entry",
  url: "/test-entry.html",
  title: "Тестовий матеріал",
  code: "TEST-01",
  category: "Тестова група",
  sectionUrl: "/test-section.html",
  text: "тестовий матеріал test-01 тестова група",
  rawText: "Тестовий матеріал"
};
function service(failureRate = 0, delayMs = 0): DiseaseService {
  return createMockService([fixture], {
    minDelay: delayMs,
    maxDelay: delayMs,
    failureRate,
    random: () => 0
  });
}
async function checkAbortBeforeDelay(): Promise<void> {
  const controller = new AbortController();
  controller.abort();
  await expectReject(delay(20, controller.signal),
    error => error instanceof DOMException && error.name === "AbortError",
    "delay скасовується до початку");
}
async function checkAbortDuringDelay(): Promise<void> {
  const controller = new AbortController();
  const pending = delay(1000, controller.signal);
  controller.abort();
  await expectReject(pending,
    error => error instanceof DOMException && error.name === "AbortError",
    "delay скасовується під час очікування");
}
async function checkAbortSignalTimeout(): Promise<void> {
  await expectReject(delay(1000, AbortSignal.timeout(10)),
    error => error instanceof DOMException && error.name === "TimeoutError",
    "AbortSignal.timeout передає TimeoutError");
}
async function checkWithTimeout(): Promise<void> {
  await expectReject(withTimeout(signal => delay(1000, signal), 20),
    error => error instanceof DOMException && error.name === "TimeoutError",
    "withTimeout обмежує час очікування");
}
async function checkDiseaseGuard(): Promise<void> {
  assert(isDisease(fixture), "валідна сторінка захворювання проходить перевірку");
  assert(!isDisease({ id: "broken", title: "Без решти полів" }), "неповна сторінка відхиляється");
}
async function checkParseList(): Promise<void> {
  assert(parseList([fixture, null, { id: "bad" }], isDisease).length === 1,
    "parseList відкидає некоректні записи");
  assert(parseList("не масив", isDisease).length === 0, "parseList повертає [] для не-масиву");
}
async function checkParseOne(): Promise<void> {
  assert(parseOne(fixture, isDisease).id === fixture.id, "parseOne повертає валідний запис");
  await expectReject(Promise.resolve().then(() => parseOne({ id: "bad" }, isDisease)),
    error => error instanceof TypeError, "parseOne відхиляє некоректний запис");
}
async function checkGetDiseases(): Promise<void> {
  const result = await service().getDiseases();
  assert(result.length === 1 && result[0].id === fixture.id, "сервіс повертає індексовані сторінки");
}
async function checkNotFound(): Promise<void> {
  await expectReject(service().getDisease("unknown"),
    error => error instanceof NotFoundError && error.id === "unknown",
    "NotFoundError містить ідентифікатор");
}
async function checkFailureRate(): Promise<void> {
  await expectReject(service(1).getDiseases(),
    error => error instanceof ServiceError && !(error instanceof NotFoundError),
    "failureRate=1 повертає ServiceError");
}
async function checkSearchAndCategory(): Promise<void> {
  const api = service();
  const found = await api.searchDiseases("TEST-01");
  const category = await api.getDiseasesByCategory("Тестова група");
  assert(found.length === 1 && category.length === 1, "пошук і категоризація працюють з індексом сайту");
}
async function checkPartialDetails(): Promise<void> {
  const base = service();
  const partial: DiseaseService = {
    ...base,
    getDiseases: async (): Promise<Disease[]> => { throw new ServiceError("Індекс тимчасово недоступний"); }
  };
  const result = await loadDetails(partial, fixture.id);
  assert(result.disease.id === fixture.id && !result.relatedAvailable && result.related.length === 0,
    "основна сторінка доступна без допоміжного індексу");
}
async function checkDetailsNotFound(): Promise<void> {
  await expectReject(loadDetails(service(), "missing"),
    error => error instanceof NotFoundError, "loadDetails передає NotFoundError");
}
async function checkLatestRequest(): Promise<void> {
  const latest = createLatestRequest();
  let cancelled = false;
  const first = latest.run(async signal => {
    try {
      await delay(100, signal);
      return "old";
    } catch (error: unknown) {
      cancelled = error instanceof DOMException && error.name === "AbortError";
      throw error;
    }
  });
  const second = latest.run(async () => "new");
  await expectReject(first, () => cancelled, "попередній запит скасовано");
  assert(await second === "new", "останній запит завершується");
}
async function checkOptions(): Promise<void> {
  const valid = readMockOptions("?delay=100&failureRate=0.4");
  assert(valid.delay === 100 && valid.failureRate === 0.4, "параметри налагодження зчитуються");
  const invalid = readMockOptions("?delay=-1&failureRate=4");
  assert(invalid.delay === undefined && invalid.failureRate === 0, "некоректні параметри замінюються типовими");
}

async function checkMotionUtilities(): Promise<void> {
  assert(prefersReducedMotion() === false, "Node test environment defaults to no reduced-motion preference");
  assert(canUseViewTransitions() === false, "View Transitions are unavailable without a browser document");
  let updated = false;
  const transition = updateWithTransition(() => { updated = true; });
  assert(updated && transition === null, "updateWithTransition runs synchronously without browser support");
  let appliedName = "";
  const element = { style: { setProperty: (_property: string, value: string) => { appliedName = value; } } } as unknown as HTMLElement;
  assert(setTransitionName(element, "c1") === "disease-c1", "safe alphanumeric identifier");
  assert(setTransitionName(element, "1f3a") === "disease-1f3a", "leading digit is protected by prefix");
  assert(setTransitionName(element, "alpha beta") === "disease-alpha-20-beta", "spaces are escaped in transition identifiers");
  assert(appliedName === "disease-alpha-20-beta", "transition name is applied to the element");
}

async function checkParallelTiming(): Promise<void> {
  const api = service(0, 100);
  const sequentialStart = performance.now();
  await api.getDiseases();
  await api.getDiseases();
  await api.getDiseases();
  const sequential = performance.now() - sequentialStart;
  const parallelStart = performance.now();
  await Promise.all([api.getDiseases(), api.getDiseases(), api.getDiseases()]);
  const parallel = performance.now() - parallelStart;
  console.log("Послідовно, мс:", Math.round(sequential));
  console.log("Паралельно, мс:", Math.round(parallel));
  assert(parallel * 2 <= sequential + 80, "паралельні запити щонайменше вдвічі швидші");
}
async function runChecks(): Promise<void> {
  const checks: Array<[string, () => Promise<void>]> = [
    ["abort before delay", checkAbortBeforeDelay],
    ["abort during delay", checkAbortDuringDelay],
    ["AbortSignal.timeout", checkAbortSignalTimeout],
    ["withTimeout", checkWithTimeout],
    ["disease type guard", checkDiseaseGuard],
    ["parseList", checkParseList],
    ["parseOne", checkParseOne],
    ["getDiseases", checkGetDiseases],
    ["NotFoundError", checkNotFound],
    ["failureRate", checkFailureRate],
    ["search and category", checkSearchAndCategory],
    ["partial details", checkPartialDetails],
    ["details NotFoundError", checkDetailsNotFound],
    ["latest request", checkLatestRequest],
    ["readMockOptions", checkOptions],
    ["parallel timing", checkParallelTiming],
    ["motion utilities", checkMotionUtilities]
  ];
  for (const [name, check] of checks) {
    await check();
    console.log("✓", name);
  }
  console.log("Успішно виконано перевірок:", checks.length);
}
await runChecks();
