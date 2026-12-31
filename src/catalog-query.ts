import { DEFAULT_QUERY, PER_PAGE } from "./types/catalog-query.js";
import type { CatalogQuery, CatalogSort } from "./types/catalog-query.js";
const categories = ["Цереброваскулярні захворювання","Нейродегенеративні захворювання","Демієлінізуючі захворювання ЦНС","Розлади з головним болем та епілепсія","Інфекційні захворювання ЦНС","Травматичні ураження ЦНС"];
const sorts: CatalogSort[] = ["title-asc","title-desc","code-asc","code-desc"];
export function readCatalogQuery(search: string): CatalogQuery {
 const params = new URLSearchParams(search);
 const pageValue = Number(params.get("page"));
 const category = params.get("category") ?? "";
 const sortValue = params.get("sort") ?? DEFAULT_QUERY.sort;
 return {
  q: (params.get("q") ?? "").trim().slice(0,120),
  category: categories.includes(category) ? category : "",
  sort: sorts.includes(sortValue as CatalogSort) ? sortValue as CatalogSort : DEFAULT_QUERY.sort,
  page: Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1
 };
}
export function writeCatalogQuery(query: CatalogQuery): string {
 const params = new URLSearchParams();
 if (query.q.trim()) params.set("q",query.q.trim());
 if (query.category) params.set("category",query.category);
 if (query.sort !== DEFAULT_QUERY.sort) params.set("sort",query.sort);
 if (query.page > 1) params.set("page",String(query.page));
 const value=params.toString(); return value ? "?"+value : "";
}
export function buildWhere(query: CatalogQuery): string {
 const q=query.q.trim().toLocaleLowerCase("uk-UA");
 return q ? JSON.stringify({or:[{title:{contains:q}},{code:{contains:q}},{text:{contains:q}},{rawText:{contains:q}}]}) : "";
}
export function buildCatalogParams(query: CatalogQuery): URLSearchParams {
 const params=new URLSearchParams();
 const where=buildWhere(query);
 if(where) params.set("_where",where);
 if(query.category) params.set("category",query.category);
 const [field,order]=query.sort.split("-");
 params.set("_sort",field==="code"?"code":"title");
 params.set("_order",order==="desc"?"desc":"asc");
 params.set("_page",String(query.page));
 params.set("_limit",String(PER_PAGE));
 return params;
}
