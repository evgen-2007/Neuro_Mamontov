export function isRecord(value) { return typeof value === "object" && value !== null && !Array.isArray(value); }
export function isDisease(value) {
  return isRecord(value) && typeof value.id === "string" && typeof value.title === "string" &&
    typeof value.category === "string" && typeof value.icdCode === "string" &&
    typeof value.summary === "string" && typeof value.description === "string" &&
    typeof value.image === "string" && typeof value.updatedAt === "string" &&
    typeof value.casesCount === "number" && Number.isFinite(value.casesCount) &&
    typeof value.dalysMillions === "number" && Number.isFinite(value.dalysMillions) &&
    typeof value.estimatedCostUah === "number" && Number.isFinite(value.estimatedCostUah);
}
export function isReview(value) {
  return isRecord(value) && typeof value.id === "string" && typeof value.diseaseId === "string" &&
    typeof value.author === "string" && typeof value.role === "string" &&
    typeof value.rating === "number" && Number.isFinite(value.rating) && value.rating >= 1 && value.rating <= 5 &&
    typeof value.text === "string" && typeof value.createdAt === "string";
}
export function parseList(value, guard) { return Array.isArray(value) ? value.filter(guard) : []; }
export function parseOne(value, guard) {
  if (!guard(value)) throw new TypeError("Отримані дані мають неправильний формат");
  return value;
}
