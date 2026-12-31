import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError } from "./errors.js";
export type LoadState<T> = { status: "loading" } | { status: "success"; data: T } | { status: "empty"; query: string } | { status: "not-found"; id: string } | { status: "error"; error: unknown };
export interface ErrorInfo { message: string; retryable: boolean; }
export function describeError(error: unknown): ErrorInfo {
 if (error instanceof NotFoundError) return { message: "Матеріал не знайдено. Поверніться до каталогу.", retryable: false };
 if (error instanceof NetworkError) return { message: "Не вдалося зв’язатися із сервером. Перевірте підключення.", retryable: true };
 if (error instanceof HttpError && (error.status === 429 || error.status >= 500)) return { message: "Сервер тимчасово недоступний. Спробуйте ще раз.", retryable: true };
 if (isTimeoutError(error)) return { message: "Сервер відповідає надто довго. Спробуйте ще раз.", retryable: true };
 if (error instanceof ParseError) return { message: "Отримані дані мають неправильний формат.", retryable: false };
 if (error instanceof HttpError) return { message: "Не вдалося виконати запит (HTTP " + error.status + ").", retryable: false };
 return { message: "Сталася непередбачена помилка.", retryable: false };
}
export function toListState<T>(items: T[], query: string): LoadState<T[]> { return items.length ? { status: "success", data: items } : { status: "empty", query }; }
