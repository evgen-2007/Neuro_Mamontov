import { createHttpService, buildUrl, buildSearchParams, type FetchFn } from "../src/http-service.js";
import { HttpError, NetworkError, NotFoundError, ParseError } from "../src/errors.js";
import { retry, backoffDelay, isRetryable } from "../src/retry.js";
import { toListState, describeError } from "../src/load-state.js";
import { readDataSource } from "../src/config.js";
import { isRecord } from "../src/parse.js";
import type { Disease } from "../src/types/disease.js";

function assert(condition: boolean, message: string): void { if (!condition) throw new Error("Assertion failed: " + message); }
const fixture: Disease = { id:"test", url:"/test.html", title:"Тест", code:"T01", category:"Тестова", sectionUrl:"/", text:"Тестова хвороба", rawText:"Опис" };
function fakeFetch(handler: (url: URL, count: number) => Response | Promise<Response>): { fetch: FetchFn; calls: number } {
 let calls = 0;
 const mock: FetchFn = async (input: RequestInfo | URL) => { calls += 1; return handler(new URL(input.toString()), calls); };
 return { fetch: mock, get calls(){return calls;} };
}
async function expectError<T extends Error>(promise: Promise<unknown>, type: new (...args: never[]) => T, check: (error: T) => boolean): Promise<void> {
 try { await promise; } catch (error: unknown) { assert(error instanceof type && check(error), "очікувана помилка " + type.name); return; }
 throw new Error("Assertion failed: promise fulfilled instead of " + type.name);
}
async function run(): Promise<void> {
 const listFetch = fakeFetch(() => new Response(JSON.stringify([fixture]), { status:200 }));
 const list = await createHttpService(listFetch.fetch, "http://localhost:3000", 100).getDiseases();
 assert(list.length === 1 && list[0].id === "test", "отримання списку");
 assert(listFetch.calls === 1, "список завантажено одним запитом");

 const missingFetch = fakeFetch(() => new Response("", { status:404 }));
 await expectError(createHttpService(missingFetch.fetch, "http://localhost:3000", 100).getDisease("x9"), NotFoundError, error => error.id === "x9");
 assert(missingFetch.calls === 1, "404 не повторюється");

 const networkFetch = fakeFetch(() => { throw new TypeError("offline"); });
 await expectError(createHttpService(networkFetch.fetch, "http://localhost:3000", 100).getDiseases(), NetworkError, error => error.cause instanceof TypeError);
 const parseFetch = fakeFetch(() => new Response("not json", { status:200 }));
 await expectError(createHttpService(parseFetch.fetch, "http://localhost:3000", 100).getDiseases(), ParseError, () => true);
 const serverFetch = fakeFetch(() => new Response("{}", { status:500 }));
 await expectError(createHttpService(serverFetch.fetch, "http://localhost:3000", 100).getDiseases(), HttpError, error => error.status === 500);
 assert(serverFetch.calls === 3, "постійний HTTP 500 виконує три спроби");

 const retryFetch = fakeFetch((_url, count) => count === 1 ? new Response("", {status:503}) : new Response(JSON.stringify([fixture]), {status:200}));
 const retried = await createHttpService(retryFetch.fetch, "http://localhost:3000", 100).getDiseases();
 assert(retried.length === 1 && retryFetch.calls === 2, "повтор після 503 успішний з двома викликами");

 assert(backoffDelay(1, 500, () => 0) === 500, "мінімальна випадкова складова backoff");
 assert(backoffDelay(1, 500, () => 1) === 1000, "максимальна випадкова складова backoff");
 assert(!isRetryable(new HttpError(400)) && isRetryable(new HttpError(429)), "повторюваність 400 і 429");
 assert(buildUrl("http://localhost:3000", "diseases", "a b").pathname.endsWith("a%20b"), "кодування ідентифікатора в URL");
 assert(buildSearchParams("").toString() === "", "порожній пошук не додає параметрів");
 assert(buildSearchParams("  ALS  ").get("_where")?.includes("als") === true, "пошук нормалізує пробіли й регістр");
 assert(toListState([], "невідомо").status === "empty", "порожній масив переходить у стан empty");
 assert(describeError(new NotFoundError("x")).retryable === false, "NotFoundError не повторюється");
 assert(describeError(new NetworkError()).retryable, "NetworkError має повтор");
 assert(readDataSource("", "localhost") === "api", "localhost використовує API");
 assert(readDataSource("", "127.0.0.1") === "api", "127.0.0.1 використовує API");
 assert(readDataSource("", "evgen-2007.github.io") === "mock", "GitHub Pages використовує mock");
 assert(readDataSource("?source=mock", "localhost") === "mock", "параметр source має пріоритет");
 assert(readDataSource("?source=api", "evgen-2007.github.io") === "api", "source=api має пріоритет");

 const validPrice = await new Response('{"price":65}', { status:200 }).json();
 const malformedPrice = await new Response('{"price":"65"}', { status:200 }).json();
 const hasNumericPrice = (value: unknown): value is { price: number } =>
  isRecord(value) && typeof value.price === "number";
 assert(hasNumericPrice(validPrice), "JSON number price passes the numeric type guard");
 assert(isRecord(malformedPrice) && typeof malformedPrice.price === "string", "JSON decoding preserves a string price");
 assert(!hasNumericPrice(malformedPrice), 'the string value "65" is rejected by the numeric type guard');
 console.log("Успішно виконано перевірок REST API.");
}
await run();
