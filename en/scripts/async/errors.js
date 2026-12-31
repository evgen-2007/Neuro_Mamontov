export class ServiceError extends Error {
  constructor(message = "Не вдалося завантажити матеріал довідника") {
    super(message);
    this.name = "ServiceError";
  }
}
export class NotFoundError extends ServiceError {
  constructor(id) {
    super("Матеріал не знайдено: " + id);
    this.name = "NotFoundError";
    this.id = id;
  }
}
export function isAbortError(error) {
  return error instanceof DOMException && error.name === "AbortError";
}
export function isTimeoutError(error) {
  return error instanceof DOMException && error.name === "TimeoutError";
}
