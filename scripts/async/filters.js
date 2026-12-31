export const DEFAULT_STATE = { query: "", category: "all", sort: "title-asc" };
export function filterByCategory(items, category) {
  return category === "all" ? [...items] : items.filter(item => item.category === category);
}
export function sortDiseases(items, sort) {
  const result = [...items];
  result.sort((a, b) => sort === "title-desc" ? b.title.localeCompare(a.title, "uk") :
    sort === "cases-desc" ? b.casesCount - a.casesCount :
    sort === "cases-asc" ? a.casesCount - b.casesCount : a.title.localeCompare(b.title, "uk"));
  return result;
}
export function applyCatalogState(items, state) {
  return sortDiseases(filterByCategory(items, state.category), state.sort);
}
