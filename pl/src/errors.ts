export class ServiceError extends Error {
  constructor(message = "Помилка сервісу довідника", options?: ErrorOptions) { super(message, options); this.name = "ServiceError"; }
}
export class NotFoundError extends ServiceError {
  constructor(public readonly id: string) { super("Матеріал не знайдено: " + id); this.name = "NotFoundError"; }
}
export class HttpError extends ServiceError {
  constructor(public readonly status: number, message = "Помилка HTTP: " + status) { super(message); this.name = "HttpError"; }
}
export class NetworkError extends ServiceError {
  constructor(message = "Не вдалося зв’язатися із сервером", options?: ErrorOptions) { super(message, options); this.name = "NetworkError"; }
}
export class ParseError extends ServiceError {
  constructor(message = "Сервер повернув некоректні дані", options?: ErrorOptions) { super(message, options); this.name = "ParseError"; }
}
export function isAbortError(error: unknown): boolean { return error instanceof DOMException && error.name === "AbortError"; }
export function isTimeoutError(error: unknown): boolean { return error instanceof DOMException && error.name === "TimeoutError"; }

export function describeError(error: unknown): string {
  if (error instanceof NotFoundError) return "Позицію не знайдено.";
  if (error instanceof HttpError && error.status === 400) return "Сервер відхилив некоректні дані.";
  if (error instanceof HttpError && error.status === 401) return "Потрібна авторизація.";
  if (error instanceof HttpError && error.status === 403) return "Недостатньо прав для цієї операції.";
  if (error instanceof HttpError && error.status === 429) return "Забагато запитів. Спробуйте пізніше.";
  if (error instanceof HttpError && error.status >= 500) return "Сервер тимчасово недоступний.";
  if (error instanceof NetworkError || isTimeoutError(error)) return "Не вдалося зв’язатися із сервером. Перевірте підключення.";
  return "Не вдалося виконати операцію. Спробуйте ще раз.";
}
