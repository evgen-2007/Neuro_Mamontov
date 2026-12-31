export class ServiceError extends Error {
  constructor(message = "Не вдалося отримати дані сервісу") { super(message); this.name = "ServiceError"; }
}
export class NotFoundError extends ServiceError {
  constructor(id) { super('Захворювання з ідентифікатором "' + id + '" не знайдено'); this.name = "NotFoundError"; this.id = id; }
}
export function isAbortError(error) { return error instanceof DOMException && error.name === "AbortError"; }
export function isTimeoutError(error) { return error instanceof DOMException && error.name === "TimeoutError"; }
