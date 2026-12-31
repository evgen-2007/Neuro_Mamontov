import type { CatalogQuery } from "./types/catalog-query.js";
import { DEFAULT_QUERY } from "./types/catalog-query.js";
function isSort(value:string):value is CatalogQuery["sort"]{return value==="title-asc"||value==="title-desc"||value==="code-asc"||value==="code-desc";}
export function readQueryFromForm(form:HTMLFormElement,current:CatalogQuery):CatalogQuery{
 const d=new FormData(form);const q=String(d.get("q")??"").trim();const category=String(d.get("category")??"");const sort=String(d.get("sort")??DEFAULT_QUERY.sort);
 return {q,category,sort:isSort(sort)?sort:DEFAULT_QUERY.sort,page:q!==current.q||category!==current.category||sort!==current.sort?1:current.page};
}
export function fillFilterForm(form:HTMLFormElement,query:CatalogQuery):void{
 const q=form.elements.namedItem("q");const c=form.elements.namedItem("category");const s=form.elements.namedItem("sort");
 if(q instanceof HTMLInputElement)q.value=query.q;if(c instanceof HTMLSelectElement)c.value=query.category;if(s instanceof HTMLSelectElement)s.value=query.sort;
}
