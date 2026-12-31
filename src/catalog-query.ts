import { DEFAULT_QUERY, PER_PAGE } from "./types/catalog-query.js";
import type { CatalogQuery, CatalogSort } from "./types/catalog-query.js";
const categories = ["Цереброваскулярні захворювання","Нейродегенеративні захворювання","Демієлінізуючі захворювання ЦНС","Розлади з головним болем та епілепсія","Інфекційні захворювання ЦНС","Травматичні ураження ЦНС"];
function isSort(value:string):value is CatalogSort{return value==="title-asc"||value==="title-desc"||value==="code-asc"||value==="code-desc";}
export function readCatalogQuery(search:string):CatalogQuery{
 const p=new URLSearchParams(search);const page=Number(p.get("page"));const category=p.get("category")??"";const sort=p.get("sort")??DEFAULT_QUERY.sort;
 return {q:(p.get("q")??"").trim().slice(0,120),category:categories.includes(category)?category:"",sort:isSort(sort)?sort:DEFAULT_QUERY.sort,page:Number.isSafeInteger(page)&&page>0?page:1};
}
export function writeCatalogQuery(query:CatalogQuery):string{
 const p=new URLSearchParams();if(query.q.trim())p.set("q",query.q.trim());if(query.category)p.set("category",query.category);if(query.sort!==DEFAULT_QUERY.sort)p.set("sort",query.sort);if(query.page>1)p.set("page",String(query.page));const value=p.toString();return value?"?"+value:"";
}
export function buildWhere(query:CatalogQuery):string{
 const q=query.q.trim().toLocaleLowerCase("uk-UA");return q?JSON.stringify({or:[{title:{contains:q}},{code:{contains:q}},{text:{contains:q}},{rawText:{contains:q}}]}):"";
}
export function buildCatalogParams(query:CatalogQuery):URLSearchParams{
 const p=new URLSearchParams();const where=buildWhere(query);if(where)p.set("_where",where);if(query.category)p.set("category",query.category);
 const [field,order]=query.sort.split("-");p.set("_sort",field==="code"?"code":"title");p.set("_order",order==="desc"?"desc":"asc");p.set("_page",String(query.page));p.set("_limit",String(PER_PAGE));return p;
}
