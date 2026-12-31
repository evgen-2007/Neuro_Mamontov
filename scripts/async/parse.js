export function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function isDisease(value) {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.url === "string" &&
    typeof value.title === "string" &&
    typeof value.code === "string" &&
    typeof value.category === "string" &&
    typeof value.sectionUrl === "string" &&
    typeof value.text === "string" &&
    typeof value.rawText === "string";
}
export function parseList(value, guard) {
  return Array.isArray(value) ? value.filter(guard) : [];
}
export function parseOne(value, guard) {
  if (!guard(value)) throw new TypeError("Дані сторінки мають неочікувану структуру");
  return value;
}
