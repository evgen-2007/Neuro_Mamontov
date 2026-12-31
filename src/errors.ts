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
