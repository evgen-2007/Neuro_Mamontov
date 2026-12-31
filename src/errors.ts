export class ServiceError extends Error {
  constructor(message = "Помилка сервісу довідника") {
    super(message);
    this.name = "ServiceError";
  }
}
export class NotFoundError extends ServiceError {
  constructor(public readonly id: string) {
    super("Матеріал не знайдено: " + id);
    this.name = "NotFoundError";
  }
}
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
