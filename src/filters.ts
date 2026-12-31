import type { Disease } from "./types/disease.js";

export interface CatalogState {
  query: string;
  category: string;
  sort: "title-asc" | "title-desc" | "cases-desc" | "cases-asc";
}

export const DEFAULT_STATE: CatalogState = {
  query: "",
  category: "all",
  sort: "title-asc"
};

export function filterByCategory(items: readonly Disease[], category: string): Disease[] {
  return category === "all" ? [...items] : items.filter((item) => item.category === category);
}

export function sortDiseases(items: readonly Disease[], sort: CatalogState["sort"]): Disease[] {
  const result = [...items];
  result.sort((a, b) => {
    if (sort === "title-desc") return b.title.localeCompare(a.title, "uk");
    if (sort === "cases-desc") return b.casesCount - a.casesCount;
    if (sort === "cases-asc") return a.casesCount - b.casesCount;
    return a.title.localeCompare(b.title, "uk");
  });
  return result;
}

export function applyCatalogState(items: readonly Disease[], state: CatalogState): Disease[] {
  return sortDiseases(filterByCategory(items, state.category), state.sort);
}
