import type { Disease, DiseasePredicate } from "./types/disease.js";
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export const isDisease: DiseasePredicate = (value: unknown): value is Disease =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.url === "string" &&
  typeof value.title === "string" &&
  typeof value.code === "string" &&
  typeof value.category === "string" &&
  typeof value.sectionUrl === "string" &&
  typeof value.text === "string" &&
  typeof value.rawText === "string";
export function parseList<T>(value: unknown, guard: (entry: unknown) => entry is T): T[] {
  return Array.isArray(value) ? value.filter(guard) : [];
}
export function parseOne<T>(value: unknown, guard: (entry: unknown) => entry is T): T {
  if (!guard(value)) throw new TypeError("Дані сторінки мають неочікувану структуру");
  return value;
}
