import type { Disease } from "./types/disease.js";
import type { Review } from "./types/review.js";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isDisease(value: unknown): value is Disease {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.category === "string" &&
    typeof value.icdCode === "string" &&
    typeof value.summary === "string" &&
    typeof value.description === "string" &&
    typeof value.image === "string" &&
    typeof value.updatedAt === "string" &&
    typeof value.casesCount === "number" && Number.isFinite(value.casesCount) &&
    typeof value.dalysMillions === "number" && Number.isFinite(value.dalysMillions) &&
    typeof value.estimatedCostUah === "number" && Number.isFinite(value.estimatedCostUah);
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" &&
    typeof value.diseaseId === "string" &&
    typeof value.author === "string" &&
    typeof value.role === "string" &&
    typeof value.rating === "number" && Number.isFinite(value.rating) &&
    value.rating >= 1 && value.rating <= 5 &&
    typeof value.text === "string" &&
    typeof value.createdAt === "string";
}

export function parseList<T>(value: unknown, guard: (entry: unknown) => entry is T): T[] {
  if (!Array.isArray(value)) return [];
  return value.filter(guard);
}

export function parseOne<T>(value: unknown, guard: (entry: unknown) => entry is T): T {
  if (!guard(value)) throw new TypeError("Отримані дані мають неправильний формат");
  return value;
}
