export class ServiceError extends Error {
  constructor(message = "Could not load manual material") {
    super(message);
    this.name = "ServiceError";
  }
}
export class NotFoundError extends ServiceError {
  constructor(id) {
    super("Information not found:" + id);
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
