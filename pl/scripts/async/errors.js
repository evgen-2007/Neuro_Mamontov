export class ServiceError extends Error {
  constructor(message = "Nie można załadować ręcznego materiału") {
    super(message);
    this.name = "ServiceError";
  }
}
export class NotFoundError extends ServiceError {
  constructor(id) {
    super("Nie znaleziono informacji:" + id);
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
