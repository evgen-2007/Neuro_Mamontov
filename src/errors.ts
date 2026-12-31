export class ServiceError extends Error {
  constructor(message = "Не вдалося отримати дані сервісу") {
    super(message);
    this.name = "ServiceError";
  }
}

export class NotFoundError extends ServiceError {
  readonly id: string;

  constructor(id: string) {
    super(`Захворювання з ідентифікатором "${id}" не знайдено`);
    this.name = "NotFoundError";
    this.id = id;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException &&
    (error.name === "AbortError" || error.name === "TimeoutError");
}

export function isTimeoutError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "TimeoutError";
}
