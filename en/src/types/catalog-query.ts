import type { Disease } from "./disease.js";
export const PER_PAGE = 6;
export const DEFAULT_QUERY = { q: "", category: "", sort: "title-asc", page: 1 } as const;
export type CatalogSort = "title-asc" | "title-desc" | "code-asc" | "code-desc";
export interface CatalogQuery { q: string; category: string; sort: CatalogSort; page: number; }
export interface Page<T> { data: T[]; page: number; perPage: number; total: number; totalPages: number; }
export type CatalogState = { status: "loading" } | { status: "success"; page: Page<Disease> } | { status: "empty"; query: CatalogQuery } | { status: "error"; error: unknown };
